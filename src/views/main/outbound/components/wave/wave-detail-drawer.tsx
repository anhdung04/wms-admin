import {
  CheckCircleOutlined,
  CheckOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
  PrinterOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import {
  Button,
  Descriptions,
  Drawer,
  Empty,
  Modal,
  Progress,
  Select,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { memberApi } from '~/api/member';
import type { MemberType } from '~/api/member';
import { outboundApi } from '~/api/outbound';
import type { OutboundType } from '~/api/outbound/types';
import { waveApi } from '~/api/wave';
import { PickTaskStatus, WaveStatus } from '~/api/wave/types';
import type { PickTaskType, WaveType } from '~/api/wave/types';
import BaseConfirmButton from '~/components/base-confirm-button';
import { printWavePickList } from '../../utils/wave-print';

interface WaveDetailDrawerProps {
  open: boolean;
  waveId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
}

const waveStatusColor: Record<string, string> = {
  [WaveStatus.CREATED]: 'default',
  [WaveStatus.RELEASED]: 'processing',
  [WaveStatus.COMPLETED]: 'success',
  [WaveStatus.CANCELLED]: 'error',
};

const taskStatusColor: Record<string, string> = {
  [PickTaskStatus.PENDING]: 'orange',
  [PickTaskStatus.COMPLETED]: 'green',
  [PickTaskStatus.SHORT_PICKED]: 'volcano',
  [PickTaskStatus.CANCELLED]: 'default',
};

export const WaveDetailDrawer = ({
  open,
  waveId,
  onClose,
  onUpdated,
}: WaveDetailDrawerProps) => {
  const { t } = useTranslation();
  const [wave, setWave] = useState<WaveType | null>(null);
  const [loading, setLoading] = useState(false);

  // Quick Pick state
  const [pickingTaskId, setPickingTaskId] = useState<string | null>(null);
  const [pickingAll, setPickingAll] = useState(false);

  // Assign Member state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [members, setMembers] = useState<MemberType[]>([]);

  const loadDetail = useCallback(async () => {
    if (!waveId) return;
    setLoading(true);
    try {
      const data = await waveApi.detail(waveId);
      setWave(data);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Không tải được chi tiết đợt lấy hàng');
      setWave(null);
    } finally {
      setLoading(false);
    }
  }, [waveId]);

  useEffect(() => {
    if (open && waveId) {
      void loadDetail();
    } else {
      setWave(null);
    }
  }, [open, waveId, loadDetail]);

  useEffect(() => {
    if (assignOpen) {
      memberApi.getOptions().then(setMembers).catch(() => setMembers([]));
    }
  }, [assignOpen]);

  const handleRelease = async () => {
    if (!wave) return;
    try {
      const updated = await waveApi.release(wave.id);
      message.success(t('outbound.wave.messages.releaseSuccess'));
      setWave(updated);
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Phát hành đợt thất bại');
    }
  };

  const handleComplete = async () => {
    if (!wave) return;
    try {
      const updated = await waveApi.complete(wave.id);
      message.success(t('outbound.wave.messages.completeSuccess'));
      setWave(updated);
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Hoàn tất đợt thất bại');
    }
  };

  const handleCancel = async () => {
    if (!wave) return;
    try {
      const updated = await waveApi.cancel(wave.id);
      message.success(t('outbound.wave.messages.cancelSuccess'));
      setWave(updated);
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Hủy đợt thất bại');
    }
  };

  const handleAssign = async () => {
    if (!wave || !selectedMemberId) return;
    setAssigning(true);
    try {
      const updated = await waveApi.assign(wave.id, { memberId: selectedMemberId });
      message.success('Đã phân công nhân viên lấy hàng thành công!');
      setWave(updated);
      setAssignOpen(false);
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Phân công nhân viên thất bại');
    } finally {
      setAssigning(false);
    }
  };

  const handleQuickPick = async (task: PickTaskType) => {
    setPickingTaskId(task.id);
    try {
      await outboundApi.pick(task.outboundId, {
        allocationId: task.allocationId,
        stagingLocationId: task.toLocationId,
        quantity: task.quantity,
      });
      message.success('Đã xác nhận nhặt hàng thành công!');
      await loadDetail();
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Xác nhận nhặt hàng thất bại');
    } finally {
      setPickingTaskId(null);
    }
  };

  const handlePickAll = async () => {
    if (!wave?.tasks?.length) return;
    const pendingTasks = wave.tasks.filter(t => t.status === PickTaskStatus.PENDING);
    if (!pendingTasks.length) return;

    setPickingAll(true);
    let successCount = 0;
    try {
      for (const task of pendingTasks) {
        await outboundApi.pick(task.outboundId, {
          allocationId: task.allocationId,
          stagingLocationId: task.toLocationId,
          quantity: task.quantity,
        });
        successCount++;
      }
      message.success(`Đã xác nhận nhặt thành công ${successCount} nhiệm vụ trong đợt!`);
      await loadDetail();
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Có lỗi xảy ra khi nhặt hàng');
      await loadDetail();
      onUpdated?.();
    } finally {
      setPickingAll(false);
    }
  };

  const taskColumns: ColumnsType<PickTaskType> = [
    {
      title: '#',
      key: 'idx',
      width: 45,
      align: 'center',
      render: (_v, _r, index) => index + 1,
    },
    {
      title: t('outbound.wave.fields.fromLocation'),
      key: 'fromLocation',
      width: 130,
      render: (_v, record) => (
        <Tag color="cyan" className="font-semibold text-sm">
          {record.fromLocation?.code || '—'}
        </Tag>
      ),
    },
    {
      title: t('outbound.fields.product'),
      key: 'product',
      render: (_v, record) => {
        const p = record.allocation?.inventory?.product;
        return p ? (
          <div>
            <div className="font-medium text-gray-800">{p.sku}</div>
            <div className="text-xs text-gray-500">{p.name}</div>
          </div>
        ) : (
          '-'
        );
      },
    },
    {
      title: 'Lô / Hạn dùng',
      key: 'batch',
      width: 140,
      render: (_v, record) => {
        const inv = record.allocation?.inventory;
        if (!inv) return '-';
        return (
          <div className="text-xs">
            <span className="font-semibold text-gray-700">{inv.batchNumber || '-'}</span>
            {inv.expiryDate && (
              <div className="text-gray-400">
                HSD:
{' '}
{new Date(inv.expiryDate).toLocaleDateString()}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: t('outbound.fields.referenceNumber'),
      key: 'outboundRef',
      width: 120,
      render: (_v, record) => (
        <span className="font-semibold text-blue-600">
          {record.outbound?.referenceNumber || '—'}
        </span>
      ),
    },
    {
      title: t('outbound.fields.quantity'),
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      align: 'right',
      render: qty => <span className="font-bold text-base text-purple-600">{qty}</span>,
    },
    {
      title: t('outbound.wave.fields.toLocation'),
      key: 'toLocation',
      width: 110,
      render: (_v, record) => (
        <Tag color="orange">{record.toLocation?.code || '—'}</Tag>
      ),
    },
    {
      title: 'Người nhặt',
      key: 'assignee',
      width: 140,
      render: (_v, record) =>
        record.assignee ? (
          <Tag color="blue">{record.assignee.fullName || record.assignee.username}</Tag>
        ) : (
          <span className="text-gray-400 text-xs">Chưa gán</span>
        ),
    },
    {
      title: t('outbound.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: status => (
        <Tag color={taskStatusColor[status] || 'default'}>
          {t(`outbound.wave.pickTaskStatus.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 110,
      align: 'center',
      render: (_v, record) => {
        if (record.status === PickTaskStatus.PENDING) {
          return (
            <Button
              type="primary"
              size="small"
              icon={<CheckOutlined />}
              loading={pickingTaskId === record.id}
              onClick={() => void handleQuickPick(record)}
              style={{ backgroundColor: '#722ed1', borderColor: '#722ed1' }}
            >
              Nhặt
            </Button>
          );
        }
        if (record.status === PickTaskStatus.COMPLETED) {
          return <span className="text-green-600 font-semibold text-xs">✓ Đã xong</span>;
        }
        return '-';
      },
    },
  ];

  const outboundColumns: ColumnsType<OutboundType> = [
    {
      title: '#',
      key: 'idx',
      width: 50,
      align: 'center',
      render: (_v, _r, index) => index + 1,
    },
    {
      title: t('outbound.fields.referenceNumber'),
      dataIndex: 'referenceNumber',
      key: 'referenceNumber',
      render: ref => <span className="font-semibold text-blue-600">{ref}</span>,
    },
    {
      title: t('outbound.fields.customer'),
      key: 'customer',
      render: (_v, record) => record.customer?.name || record.customer?.code || '-',
    },
    {
      title: t('outbound.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: status => (
        <Tag>{t(`outbound.status.${status}`, { defaultValue: status })}</Tag>
      ),
    },
  ];

  const completedTasksCount = useMemo(
    () =>
      (wave?.tasks ?? []).filter(
        t => t.status === PickTaskStatus.COMPLETED || t.status === PickTaskStatus.SHORT_PICKED,
      ).length,
    [wave?.tasks],
  );

  const totalTasksCount = wave?.tasks?.length ?? 0;
  const progressPercent =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const pendingTasksCount = useMemo(
    () => (wave?.tasks ?? []).filter(t => t.status === PickTaskStatus.PENDING).length,
    [wave?.tasks],
  );

  const totalTasksQuantity = useMemo(
    () => (wave?.tasks ?? []).reduce((sum, t) => sum + (t.quantity || 0), 0),
    [wave?.tasks],
  );

  const pickedTasksQuantity = useMemo(
    () =>
      (wave?.tasks ?? [])
        .filter(t => t.status === PickTaskStatus.COMPLETED || t.status === PickTaskStatus.SHORT_PICKED)
        .reduce((sum, t) => sum + (t.quantity || 0), 0),
    [wave?.tasks],
  );

  const waveAssignee = useMemo(
    () => wave?.tasks?.find(t => t.assignee)?.assignee,
    [wave?.tasks],
  );

  return (
    <>
      <Drawer
        title={
          <div className="flex items-center gap-3">
            <span>{t('outbound.wave.detailTitle')}</span>
            {wave && (
              <Tag color={waveStatusColor[wave.status] ?? 'default'} className="text-sm font-semibold">
                {t(`outbound.wave.status.${wave.status}`, { defaultValue: wave.status })}
              </Tag>
            )}
          </div>
        }
        open={open}
        onClose={onClose}
        width={960}
        extra={
          wave && (
            <Space>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => printWavePickList(wave)}
                disabled={!wave.tasks?.length}
              >
                In bảng nhặt
              </Button>

              {wave.status === WaveStatus.CREATED && (
                <>
                  <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    onClick={handleRelease}
                    style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                  >
                    {t('outbound.wave.actions.release')}
                  </Button>
                  <BaseConfirmButton
                    confirmTitle="Bạn có chắc chắn muốn hủy đợt lấy hàng này? Các đơn hàng sẽ được tách ra khỏi đợt."
                    onConfirm={handleCancel}
                    icon={<CloseCircleOutlined />}
                    type="default"
                    danger
                    showChildren
                  >
                    {t('outbound.wave.actions.cancel')}
                  </BaseConfirmButton>
                </>
              )}

              {wave.status === WaveStatus.RELEASED && (
                <>
                  <Button
                    icon={<UserSwitchOutlined />}
                    onClick={() => setAssignOpen(true)}
                  >
                    Phân công
                  </Button>

                  {pendingTasksCount > 0 && (
                    <Button
                      type="primary"
                      icon={<CheckOutlined />}
                      loading={pickingAll}
                      onClick={handlePickAll}
                      style={{ backgroundColor: '#722ed1', borderColor: '#722ed1' }}
                    >
                      Nhặt tất cả (
{pendingTasksCount}
)
                    </Button>
                  )}

                  <Button
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    onClick={handleComplete}
                    disabled={progressPercent < 100}
                    style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                  >
                    {t('outbound.wave.actions.complete')}
                  </Button>
                </>
              )}
            </Space>
          )
        }
      >
        <Spin spinning={loading}>
          {wave ? (
            <div className="space-y-6">
              <Descriptions
                title="Thông tin đợt lấy hàng"
                bordered
                size="small"
                column={{ xs: 1, sm: 2, md: 3 }}
              >
                <Descriptions.Item label={t('outbound.wave.fields.code')}>
                  <span className="font-semibold text-blue-600 text-base">{wave.code}</span>
                </Descriptions.Item>
                <Descriptions.Item label={t('outbound.fields.warehouse')}>
                  {wave.warehouse ? `${wave.warehouse.code} - ${wave.warehouse.name}` : wave.warehouseId}
                </Descriptions.Item>
                <Descriptions.Item label={t('outbound.fields.status')}>
                  <Tag color={waveStatusColor[wave.status] ?? 'default'}>
                    {t(`outbound.wave.status.${wave.status}`, { defaultValue: wave.status })}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Tổng SL gom">
                  <span className="font-bold text-purple-700 text-base">
{totalTasksQuantity}
{' '}
cái
                  </span>
                  {pickedTasksQuantity > 0 && (
                    <span className="text-xs text-gray-500 ml-2">
                      (Đã nhặt:
{' '}
{pickedTasksQuantity}
/
{totalTasksQuantity}
)
                    </span>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="Số phiếu xuất">
                  <Tag color="blue">
{wave.outbounds?.length || 0}
{' '}
đơn xuất kho
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Nhân viên phụ trách">
                  {waveAssignee ? (
                    <Tag color="cyan">{waveAssignee.fullName || waveAssignee.username}</Tag>
                  ) : (
                    <span className="text-gray-400">Chưa gán</span>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label={t('outbound.wave.fields.releasedAt')}>
                  {wave.releasedAt ? new Date(wave.releasedAt).toLocaleString() : '-'}
                </Descriptions.Item>
                <Descriptions.Item label={t('outbound.wave.fields.completedAt')}>
                  {wave.completedAt ? new Date(wave.completedAt).toLocaleString() : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Tiến độ nhặt hàng">
                  <Progress
                    percent={progressPercent}
                    size="small"
                    status={progressPercent === 100 ? 'success' : 'active'}
                  />
                </Descriptions.Item>
                <Descriptions.Item label={t('outbound.fields.note')} span={3}>
                  {wave.note || '-'}
                </Descriptions.Item>
              </Descriptions>

              <Tabs
                defaultActiveKey="tasks"
                onChange={() => {
                  void loadDetail();
                }}
                items={[
                  {
                    key: 'tasks',
                    label: `Lộ trình nhặt hàng (Pick Tasks: ${wave.tasks?.length || 0})`,
                    children: (
                      <Table
                        rowKey="id"
                        dataSource={wave.tasks ?? []}
                        columns={taskColumns}
                        pagination={false}
                        size="small"
                        bordered
                        locale={{ emptyText: 'Chưa có nhiệm vụ nhặt hàng. Hãy bấm Phát hành (Release) để sinh nhiệm vụ.' }}
                      />
                    ),
                  },
                  {
                    key: 'outbounds',
                    label: `Phiếu xuất trong đợt (${wave.outbounds?.length || 0})`,
                    children: (
                      <Table
                        rowKey="id"
                        dataSource={wave.outbounds ?? []}
                        columns={outboundColumns}
                        pagination={false}
                        size="small"
                        bordered
                      />
                    ),
                  },
                ]}
              />
            </div>
          ) : (
            <Empty description="Không có dữ liệu đợt lấy hàng" />
          )}
        </Spin>
      </Drawer>

      <Modal
        title="Phân công nhân viên lấy hàng (Wave Assignment)"
        open={assignOpen}
        onCancel={() => setAssignOpen(false)}
        onOk={handleAssign}
        confirmLoading={assigning}
        okButtonProps={{ disabled: !selectedMemberId }}
      >
        <div className="space-y-4 py-3">
          <p className="text-sm text-gray-600">
            Chọn nhân viên phụ trách thực hiện nhiệm vụ lấy hàng trong đợt Wave:
          </p>
          <Select
            placeholder="Chọn nhân viên kho..."
            className="w-full"
            value={selectedMemberId}
            onChange={setSelectedMemberId}
            options={members.map(m => ({
              value: m.id,
              label: `${m.fullName} (@${m.username})`,
            }))}
          />
        </div>
      </Modal>
    </>
  );
};
