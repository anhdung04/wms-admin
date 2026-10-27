import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  PlayCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Drawer,
  Popconfirm,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { cycleCountApi } from '~/api/cycle-count';
import {
  CycleCountDetailStatus,
  CycleCountSessionStatus,
} from '~/api/cycle-count/types';
import type {
  CycleCountDetailType,
  CycleCountSessionType,
} from '~/api/cycle-count/types';
import { AddCycleCountLineModal } from './add-cycle-count-line-modal';
import { SubmitCountModal } from './submit-count-modal';

interface CycleCountDetailDrawerProps {
  open: boolean;
  sessionId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
}

const statusColor: Record<string, string> = {
  [CycleCountSessionStatus.DRAFT]: 'default',
  [CycleCountSessionStatus.IN_PROGRESS]: 'processing',
  [CycleCountSessionStatus.COMPLETED]: 'success',
  [CycleCountSessionStatus.CANCELLED]: 'error',
};

const statusLabel: Record<string, string> = {
  [CycleCountSessionStatus.DRAFT]: 'Bản nháp (DRAFT)',
  [CycleCountSessionStatus.IN_PROGRESS]: 'Đang kiểm kê (IN PROGRESS)',
  [CycleCountSessionStatus.COMPLETED]: 'Hoàn thành (COMPLETED)',
  [CycleCountSessionStatus.CANCELLED]: 'Đã hủy (CANCELLED)',
};

export const CycleCountDetailDrawer = ({
  open,
  sessionId,
  onClose,
  onUpdated,
}: CycleCountDetailDrawerProps) => {
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<CycleCountSessionType | null>(null);

  // Modals inside drawer
  const [addLineOpen, setAddLineOpen] = useState(false);
  const [submitCountOpen, setSubmitCountOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<CycleCountDetailType | null>(null);

  const loadDetail = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await cycleCountApi.detail(id);
      setSession(data);
    } catch (err: unknown) {
      const error = err as { message?: string };
      message.error(error?.message || 'Không thể tải chi tiết đợt kiểm kê');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && sessionId) {
      void loadDetail(sessionId);
    } else {
      setSession(null);
    }
  }, [open, sessionId, loadDetail]);

  const handleStart = async () => {
    if (!session) return;
    try {
      const updated = await cycleCountApi.start(session.id);
      message.success('Đã bắt đầu đợt kiểm kê. Số liệu sổ sách đã được chụp mốc (snapshot)!');
      setSession(updated);
      onUpdated?.();
    } catch (err: unknown) {
      const error = err as { message?: string };
      message.error(error?.message || 'Không thể bắt đầu đợt kiểm kê');
    }
  };

  const handleComplete = async () => {
    if (!session) return;
    try {
      const updated = await cycleCountApi.complete(session.id);
      message.success('Đã hoàn thành kiểm kê và tự động cân bằng tồn kho vào Thẻ kho!');
      setSession(updated);
      onUpdated?.();
    } catch (err: unknown) {
      const error = err as { message?: string };
      message.error(error?.message || 'Không thể hoàn thành đợt kiểm kê');
    }
  };

  const handleCancel = async () => {
    if (!session) return;
    try {
      const updated = await cycleCountApi.cancel(session.id);
      message.success('Đã hủy đợt kiểm kê');
      setSession(updated);
      onUpdated?.();
    } catch (err: unknown) {
      const error = err as { message?: string };
      message.error(error?.message || 'Không thể hủy đợt kiểm kê');
    }
  };

  // Metrics summary
  const metrics = useMemo(() => {
    const details = session?.details || [];
    const totalLines = details.length;
    const countedLines = details.filter(d => d.status !== CycleCountDetailStatus.PENDING).length;
    const matchedLines = details.filter(d => d.status === CycleCountDetailStatus.COUNTED).length;
    const varianceLines = details.filter(d => d.status === CycleCountDetailStatus.VARIANCE).length;
    return { totalLines, countedLines, matchedLines, varianceLines };
  }, [session?.details]);

  const columns: ColumnsType<CycleCountDetailType> = [
    {
      title: '#',
      width: 50,
      align: 'center',
      render: (_v, _r, index) => index + 1,
    },
    {
      title: 'Vị trí kệ',
      key: 'location',
      width: 130,
      render: (_v, record) => (
        <Tag color="cyan" className="font-semibold text-xs">
          {record.location?.code || record.locationId}
        </Tag>
      ),
    },
    {
      title: 'Sản phẩm',
      key: 'product',
      width: 240,
      render: (_v, record) => (
        <div className="py-1">
          <div className="font-semibold text-blue-600">
            {record.product?.sku || '—'}
          </div>
          {record.product?.name && (
            <div className="text-xs text-gray-500 whitespace-normal break-words line-clamp-2">
              {record.product.name}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Số lô / HSD',
      key: 'batch',
      width: 140,
      render: (_v, record) => (
        <div className="text-xs">
          <div>{record.batchNumber || '—'}</div>
          {record.expiryDate && (
            <div className="text-gray-400">
HSD:
{record.expiryDate}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Tồn sổ sách',
      dataIndex: 'systemQuantity',
      key: 'systemQuantity',
      width: 110,
      align: 'right',
      render: qty => <span className="font-semibold text-gray-700">{qty}</span>,
    },
    {
      title: 'Thực tế đếm',
      key: 'countedQuantity',
      width: 110,
      align: 'right',
      render: (_v, record) =>
        record.status === CycleCountDetailStatus.PENDING ? (
          <span className="text-gray-300">—</span>
        ) : (
          <span className="font-bold text-blue-700">{record.countedQuantity}</span>
        ),
    },
    {
      title: 'Chênh lệch',
      key: 'varianceQuantity',
      width: 120,
      align: 'center',
      render: (_v, record) => {
        if (record.status === CycleCountDetailStatus.PENDING) {
          return <Tag>Chờ đếm</Tag>;
        }
        const v = record.varianceQuantity ?? record.countedQuantity - record.systemQuantity;
        if (v === 0) {
          return <Tag color="success">0 (Khớp)</Tag>;
        }
        if (v < 0) {
          return <Tag color="error" className="font-semibold">
{v}
{' '}
(Thiếu)
                 </Tag>;
        }
        return <Tag color="warning" className="font-semibold">
+
{v}
{' '}
(Thừa)
               </Tag>;
      },
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 120,
      align: 'center',
      render: (_v, record) => {
        const colorMap: Record<string, string> = {
          [CycleCountDetailStatus.PENDING]: 'default',
          [CycleCountDetailStatus.COUNTED]: 'success',
          [CycleCountDetailStatus.VARIANCE]: 'error',
        };
        const labelMap: Record<string, string> = {
          [CycleCountDetailStatus.PENDING]: 'Chờ đếm',
          [CycleCountDetailStatus.COUNTED]: 'Khớp số',
          [CycleCountDetailStatus.VARIANCE]: 'Chênh lệch',
        };
        return <Tag color={colorMap[record.status]}>{labelMap[record.status] || record.status}</Tag>;
      },
    },
    {
      title: 'Ghi chú kiểm kê',
      dataIndex: 'notes',
      key: 'notes',
      width: 160,
      ellipsis: true,
      render: val => val || '—',
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 110,
      align: 'center',
      fixed: 'right',
      render: (_v, record) =>
        session?.status === CycleCountSessionStatus.IN_PROGRESS ? (
          <Tooltip title="Nhập / Sửa số lượng đếm thực tế">
            <Button
              size="small"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedDetail(record);
                setSubmitCountOpen(true);
              }}
            >
              Nhập đếm
            </Button>
          </Tooltip>
        ) : (
          <span className="text-gray-300">—</span>
        ),
    },
  ];

  return (
    <Drawer
      title={
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg">Chi tiết đợt kiểm kê</span>
          {session && (
            <Tag color={statusColor[session.status] ?? 'default'} className="font-semibold">
              {statusLabel[session.status] || session.status}
            </Tag>
          )}
        </div>
      }
      open={open}
      onClose={onClose}
      width={1150}
      extra={
        session && (
          <Space wrap>
            {session.status === CycleCountSessionStatus.DRAFT && (
              <>
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setAddLineOpen(true)}
                >
                  Thêm vị trí kệ
                </Button>
                <Popconfirm
                  title="Bắt đầu kiểm kê?"
                  description="Hệ thống sẽ chốt ảnh mốc sổ sách (Snapshot) của toàn bộ các dòng kiểm kê đã chọn."
                  onConfirm={handleStart}
                  okText="Bắt đầu"
                  cancelText="Hủy"
                >
                  <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    disabled={!session.details?.length}
                  >
                    Bắt đầu kiểm kê
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="Hủy đợt kiểm kê này?"
                  onConfirm={handleCancel}
                  okText="Đồng ý hủy"
                  cancelText="Quay lại"
                >
                  <Button danger icon={<CloseCircleOutlined />}>
                    Hủy đợt
                  </Button>
                </Popconfirm>
              </>
            )}

            {session.status === CycleCountSessionStatus.IN_PROGRESS && (
              <>
                <Popconfirm
                  title="Hoàn thành kiểm kê và cân bằng kho?"
                  description="Hệ thống sẽ tự động cập nhật số dư kho theo chênh lệch thực tế và ghi nhận vào Thẻ kho."
                  onConfirm={handleComplete}
                  okText="Hoàn thành & Cân bằng"
                  cancelText="Quay lại"
                >
                  <Button
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                    disabled={metrics.countedLines < metrics.totalLines}
                  >
                    Hoàn thành & Cân bằng
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="Hủy đợt kiểm kê này?"
                  onConfirm={handleCancel}
                  okText="Đồng ý hủy"
                  cancelText="Quay lại"
                >
                  <Button danger icon={<CloseCircleOutlined />}>
                    Hủy đợt
                  </Button>
                </Popconfirm>
              </>
            )}
          </Space>
        )
      }
    >
      {session && (
        <div className="space-y-6">
          {session.status === CycleCountSessionStatus.COMPLETED && (
            <Alert
              type="success"
              showIcon
              message="Đợt kiểm kê đã hoàn tất thành công!"
              description={`Hoàn thành vào lúc ${session.completedAt ? new Date(session.completedAt).toLocaleString() : 'vừa xong'}. Toàn bộ chênh lệch đã được hệ thống tự động cân bằng vào Thẻ kho (Inventory Transactions).`}
            />
          )}

          {session.status === CycleCountSessionStatus.DRAFT && (
            <Alert
              type="info"
              showIcon
              message="Đợt kiểm kê đang ở trạng thái Bản nháp (DRAFT)"
              description="Anh có thể bấm '+ Thêm vị trí kệ' để chọn danh sách các kệ cần kiểm kê. Sau đó bấm 'Bắt đầu kiểm kê' để hệ thống khóa mốc số liệu sổ sách."
            />
          )}

          {session.status === CycleCountSessionStatus.IN_PROGRESS && (
            <Alert
              type="warning"
              showIcon
              message="Đợt kiểm kê đang diễn ra (IN PROGRESS)"
              description="Kiểm kê viên tiến hành đếm hàng thực tế tại từng kệ và bấm nút 'Nhập đếm' ở mỗi dòng. Khi đếm đủ tất cả các vị trí, bấm 'Hoàn thành & Cân bằng' để chốt sổ."
            />
          )}

          {/* Session Overview Descriptions */}
          <Descriptions size="small" bordered column={{ xs: 1, sm: 2, md: 3 }}>
            <Descriptions.Item label="Mã đợt">
              <span className="font-semibold text-blue-600">{session.code}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Tên đợt">{session.name}</Descriptions.Item>
            <Descriptions.Item label="Kho kiểm kê">
              {session.warehouse ? `${session.warehouse.code} - ${session.warehouse.name}` : session.warehouseId}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tạo">
              {new Date(session.createdDate).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="Bắt đầu kiểm kê">
              {session.startedAt ? new Date(session.startedAt).toLocaleString() : 'Chưa bắt đầu'}
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú" span={2}>
              {session.notes || '—'}
            </Descriptions.Item>
          </Descriptions>

          {/* Quick Metrics Bar */}
          <Row gutter={16}>
            <Col span={6}>
              <Card size="small">
                <Statistic title="Tổng số vị trí" value={metrics.totalLines} />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Đã kiểm đếm"
                  value={metrics.countedLines}
                  suffix={`/ ${metrics.totalLines}`}
                  valueStyle={{ color: '#1677ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Khớp số 100%"
                  value={metrics.matchedLines}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Có sai lệch"
                  value={metrics.varianceLines}
                  valueStyle={{ color: metrics.varianceLines > 0 ? '#ff4d4f' : '#8c8c8c' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Details Table */}
          <div className="space-y-2">
            <div className="font-bold text-base text-gray-800">
              Danh sách chi tiết các vị trí kiểm kê (
{session.details?.length || 0}
)
            </div>
            <Table<CycleCountDetailType>
              rowKey="id"
              dataSource={session.details || []}
              columns={columns}
              pagination={false}
              bordered
              size="small"
              loading={loading}
              scroll={{ x: 1250 }}
              locale={{ emptyText: 'Chưa có vị trí kệ nào trong đợt kiểm kê' }}
            />
          </div>
        </div>
      )}

      {/* Nested Modals */}
      {session && (
        <>
          <AddCycleCountLineModal
            open={addLineOpen}
            session={session}
            onClose={() => setAddLineOpen(false)}
            onSuccess={updated => {
              setSession(updated);
              onUpdated?.();
            }}
          />

          <SubmitCountModal
            open={submitCountOpen}
            sessionId={session.id}
            detail={selectedDetail}
            onClose={() => {
              setSubmitCountOpen(false);
              setSelectedDetail(null);
            }}
            onSuccess={updated => {
              setSession(updated);
              onUpdated?.();
            }}
          />
        </>
      )}
    </Drawer>
  );
};
