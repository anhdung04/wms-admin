import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  PlayCircleOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import { Button, Progress, Space, Tag, Tooltip, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';
import { waveApi } from '~/api/wave';
import { WaveStatus } from '~/api/wave/types';
import type { WaveStatusType, WaveType } from '~/api/wave/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { printWavePickList } from '../../utils/wave-print';
import { WaveDetailDrawer } from './wave-detail-drawer';

const waveStatusColor: Record<string, string> = {
  [WaveStatus.CREATED]: 'default',
  [WaveStatus.RELEASED]: 'processing',
  [WaveStatus.COMPLETED]: 'success',
  [WaveStatus.CANCELLED]: 'error',
};

interface WaveTabViewProps {
  active?: boolean;
}

interface FilterState {
  pageIndex: number;
  pageSize: number;
  warehouseId?: string;
  status?: WaveStatusType;
}

export const WaveTabView = ({ active }: WaveTabViewProps = {}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WaveType[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<FilterState>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });
  const [selectedWaveId, setSelectedWaveId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);

  useEffect(() => {
    warehouseApi.getOptions().then(setWarehouses).catch(() => setWarehouses([]));
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await waveApi.list({
        pageIndex: page.pageIndex,
        pageSize: page.pageSize,
        warehouseId: page.warehouseId,
        status: page.status,
      });
      setData(res.data ?? []);
      setTotal(res.total ?? 0);
    } catch (error: unknown) {
      console.error('Failed to load waves:', error);
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (active) {
      void loadData();
    }
  }, [active, loadData]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: t('outbound.fields.warehouse', { defaultValue: 'Kho hàng' }),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'status',
        name: t('outbound.fields.status', { defaultValue: 'Trạng thái' }),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: Object.values(WaveStatus).map(status => ({
          value: status,
          name: t(`outbound.wave.status.${status}`, { defaultValue: status }),
        })),
      },
    ],
    [t, warehouses],
  );

  const handleFilter = useCallback((values: Record<string, unknown>) => {
    setPage(prev => ({
      ...prev,
      pageIndex: PAGE_INDEX,
      warehouseId: (values.warehouseId as string) || undefined,
      status: (values.status as WaveStatusType) || undefined,
    }));
  }, []);

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({
      pageIndex: PAGE_INDEX,
      pageSize: prev.pageSize,
    }));
  }, []);

  const handleOpenDetail = (waveId: string) => {
    setSelectedWaveId(waveId);
    setDetailOpen(true);
  };

  const handlePrintRow = async (waveRecord: WaveType) => {
    try {
      message.loading({ content: 'Đang tải dữ liệu đợt để in...', key: 'wave-print' });
      const fullWave = await waveApi.detail(waveRecord.id);
      message.destroy('wave-print');
      printWavePickList(fullWave);
    } catch {
      message.error({ content: 'Không tải được chi tiết đợt lấy hàng', key: 'wave-print' });
    }
  };

  const handleRelease = async (id: string) => {
    try {
      await waveApi.release(id);
      message.success(t('outbound.wave.messages.releaseSuccess'));
      void loadData();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Phát hành đợt thất bại');
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await waveApi.complete(id);
      message.success(t('outbound.wave.messages.completeSuccess'));
      void loadData();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Hoàn tất đợt thất bại');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await waveApi.cancel(id);
      message.success(t('outbound.wave.messages.cancelSuccess'));
      void loadData();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || 'Hủy đợt thất bại');
    }
  };

  const columns: ColumnsType<WaveType> = [
    {
      title: t('common.index', { defaultValue: 'STT' }),
      key: 'idx',
      width: 65,
      align: 'center',
      render: (_v, _r, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('outbound.wave.fields.code'),
      dataIndex: 'code',
      key: 'code',
      width: 170,
      render: (code, record) => (
        <a
          onClick={() => handleOpenDetail(record.id)}
          className="font-semibold text-blue-600 hover:underline cursor-pointer"
        >
          {code}
        </a>
      ),
    },
    {
      title: t('outbound.fields.warehouse'),
      key: 'warehouse',
      render: (_v, record) =>
        record.warehouse ? `${record.warehouse.code} - ${record.warehouse.name}` : '—',
    },
    {
      title: 'Số đơn gom',
      key: 'outboundCount',
      width: 110,
      align: 'center',
      render: (_v, record) => (
        <Tag color="blue" className="font-semibold">
          {record.outboundCount ?? record.outbounds?.length ?? 0}
{' '}
đơn
        </Tag>
      ),
    },
    {
      title: 'Tổng SL nhặt',
      key: 'totalQuantity',
      width: 110,
      align: 'right',
      render: (_v, record) => (
        <span className="font-bold text-purple-700 text-sm">
          {record.totalQuantity ?? 0}
        </span>
      ),
    },
    {
      title: 'Tiến độ',
      key: 'progress',
      width: 150,
      render: (_v, record) => {
        const percent = record.progressPercent ?? 0;
        return (
          <Progress
            percent={percent}
            size="small"
            status={percent === 100 ? 'success' : 'active'}
          />
        );
      },
    },
    {
      title: t('outbound.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 130,
      align: 'center',
      render: status => (
        <Tag color={waveStatusColor[status] ?? 'default'} className="font-semibold">
          {t(`outbound.wave.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('outbound.wave.fields.releasedAt'),
      dataIndex: 'releasedAt',
      key: 'releasedAt',
      width: 160,
      render: date => (date ? new Date(date).toLocaleString() : '-'),
    },
    {
      title: t('outbound.wave.fields.completedAt'),
      dataIndex: 'completedAt',
      key: 'completedAt',
      width: 160,
      render: date => (date ? new Date(date).toLocaleString() : '-'),
    },
    {
      title: t('outbound.fields.note'),
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      render: note => note || '-',
    },
    {
      title: t('common.action'),
      key: 'action',
      fixed: 'right',
      width: 180,
      align: 'center',
      render: (_v, record) => (
        <Space size="small">
          <Tooltip title={t('common.view', { defaultValue: 'Xem chi tiết' })}>
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleOpenDetail(record.id)}
            />
          </Tooltip>

          <Tooltip title="In bảng kê nhặt hàng (Wave Pick Sheet)">
            <Button
              type="text"
              size="small"
              icon={<PrinterOutlined className="text-purple-600" />}
              onClick={() => void handlePrintRow(record)}
            />
          </Tooltip>

          {record.status === WaveStatus.CREATED && (
            <>
              <Tooltip title={t('outbound.wave.actions.release')}>
                <Button
                  type="text"
                  size="small"
                  icon={<PlayCircleOutlined className="text-green-600" />}
                  onClick={() => handleRelease(record.id)}
                />
              </Tooltip>

              <BaseConfirmButton
                confirmTitle="Bạn có chắc chắn muốn hủy đợt lấy hàng này?"
                onConfirm={() => handleCancel(record.id)}
                icon={<CloseCircleOutlined className="text-red-500" />}
                type="text"
                size="small"
              />
            </>
          )}

          {record.status === WaveStatus.RELEASED && (
            <Tooltip title={t('outbound.wave.actions.complete')}>
              <Button
                type="text"
                size="small"
                icon={<CheckCircleOutlined className="text-blue-600" />}
                disabled={(record.progressPercent ?? 0) < 100}
                onClick={() => handleComplete(record.id)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <BaseFilter
        filters={filters}
        isLoading={loading}
        onFilter={handleFilter}
        onReset={handleFilterReset}
      />

      <BaseTable<WaveType>
        tableId="wave-list"
        data={data}
        total={total}
        isLoading={loading}
        columns={columns}
        rowKey="id"
        pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
        onPageChange={(pageIndex, pageSize) =>
          setPage(prev => ({ ...prev, pageIndex, pageSize }))
        }
      />

      {detailOpen && selectedWaveId && (
        <WaveDetailDrawer
          open={detailOpen}
          waveId={selectedWaveId}
          onClose={() => {
            setDetailOpen(false);
            setSelectedWaveId(null);
          }}
          onUpdated={() => void loadData()}
        />
      )}
    </div>
  );
};
