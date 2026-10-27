import { EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { cycleCountApi } from '~/api/cycle-count';
import { CycleCountSessionStatus } from '~/api/cycle-count/types';
import type { CycleCountSessionType } from '~/api/cycle-count/types';
import type { WarehouseType } from '~/api/warehouse/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import { CreateCycleCountModal } from './create-cycle-count-modal';
import { CycleCountDetailDrawer } from './cycle-count-detail-drawer';

interface CycleCountTabProps {
  warehouses: WarehouseType[];
  active?: boolean;
}

interface FilterState {
  pageIndex: number;
  pageSize: number;
  warehouseId?: string;
  status?: string;
}

const statusColor: Record<string, string> = {
  [CycleCountSessionStatus.DRAFT]: 'default',
  [CycleCountSessionStatus.IN_PROGRESS]: 'processing',
  [CycleCountSessionStatus.COMPLETED]: 'success',
  [CycleCountSessionStatus.CANCELLED]: 'error',
};

const statusLabel: Record<string, string> = {
  [CycleCountSessionStatus.DRAFT]: 'Bản nháp (DRAFT)',
  [CycleCountSessionStatus.IN_PROGRESS]: 'Đang kiểm kê',
  [CycleCountSessionStatus.COMPLETED]: 'Hoàn thành',
  [CycleCountSessionStatus.CANCELLED]: 'Đã hủy',
};

export const CycleCountTab = ({ warehouses, active }: CycleCountTabProps) => {
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.CYCLE_COUNT.CREATE);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CycleCountSessionType[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<FilterState>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cycleCountApi.list({
        pageIndex: page.pageIndex,
        pageSize: page.pageSize,
        warehouseId: page.warehouseId,
        status: page.status,
      });
      setData(res.data ?? []);
      setTotal(res.total ?? 0);
    } catch {
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    if (active) {
      void loadSessions();
    }
  }, [active, loadSessions]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: 'Kho hàng',
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'status',
        name: 'Trạng thái',
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: CycleCountSessionStatus.DRAFT, name: 'Bản nháp (DRAFT)' },
          { value: CycleCountSessionStatus.IN_PROGRESS, name: 'Đang kiểm kê (IN_PROGRESS)' },
          { value: CycleCountSessionStatus.COMPLETED, name: 'Đã hoàn thành (COMPLETED)' },
          { value: CycleCountSessionStatus.CANCELLED, name: 'Đã hủy (CANCELLED)' },
        ],
      },
    ],
    [warehouses],
  );

  const handleFilter = useCallback((values: Record<string, unknown>) => {
    setPage(prev => ({
      ...prev,
      pageIndex: PAGE_INDEX,
      warehouseId: typeof values.warehouseId === 'string' ? values.warehouseId : undefined,
      status: typeof values.status === 'string' ? values.status : undefined,
    }));
  }, []);

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({
      pageIndex: PAGE_INDEX,
      pageSize: prev.pageSize,
    }));
  }, []);

  const openDetail = (session: CycleCountSessionType) => {
    setSelectedSessionId(session.id);
    setIsDetailOpen(true);
  };

  const columns: ColumnsType<CycleCountSessionType> = [
    {
      title: '#',
      key: 'index',
      width: 55,
      align: 'center',
      render: (_v, _r, i) => (page.pageIndex - 1) * page.pageSize + i + 1,
    },
    {
      title: 'Mã đợt kiểm kê',
      dataIndex: 'code',
      key: 'code',
      width: 170,
      render: (code: string, record) => (
        <a
          className="font-semibold text-blue-600 hover:text-blue-700"
          onClick={() => openDetail(record)}
        >
          {code}
        </a>
      ),
    },
    {
      title: 'Tên đợt kiểm kê',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record) => (
        <div>
          <span className="font-medium text-gray-800">{name}</span>
          {record.notes && (
            <div className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{record.notes}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Kho áp dụng',
      key: 'warehouse',
      width: 190,
      render: (_v, record) => {
        if (!record.warehouse) return <span className="text-gray-400">—</span>;
        return (
          <span className="text-sm">
            <span className="font-medium">{record.warehouse.code}</span>
{' '}
-
{record.warehouse.name}
          </span>
        );
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 160,
      align: 'center',
      render: (status: string) => (
        <Tag color={statusColor[status] || 'default'} className="font-medium px-2.5 py-0.5">
          {statusLabel[status] || status}
        </Tag>
      ),
    },
    {
      title: 'Quy mô / Dòng',
      key: 'linesCount',
      width: 140,
      align: 'center',
      render: (_v, record) => {
        const lines = record.details ?? [];
        if (lines.length === 0) return <span className="text-gray-400">0 dòng</span>;
        const counted = lines.filter(l => l.status !== 'PENDING').length;
        return (
          <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
            {counted}
/
{lines.length}
{' '}
vị trí đã đếm
          </span>
        );
      },
    },
    {
      title: 'Ngày bắt đầu',
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 155,
      render: val => (val ? dayjs(val).format('YYYY-MM-DD HH:mm') : <span className="text-gray-400">—</span>),
    },
    {
      title: 'Ngày hoàn thành',
      dataIndex: 'completedAt',
      key: 'completedAt',
      width: 155,
      render: val => (val ? dayjs(val).format('YYYY-MM-DD HH:mm') : <span className="text-gray-400">—</span>),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 100,
      align: 'center',
      render: (_v, record) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết & thao tác">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => openDetail(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-1">
        <div className="text-sm text-gray-500">
          Quản lý các đợt kiểm kê định kỳ, khóa snapshot sổ sách, ghi nhận số đếm và tự động cân bằng chênh lệch tồn kho.
        </div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={() => void loadSessions()}
          >
            Tải lại
          </Button>
          {canCreate && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsCreateOpen(true)}
            >
              Tạo đợt kiểm kê
            </Button>
          )}
        </Space>
      </div>

      <BaseFilter
        filters={filters}
        isLoading={loading}
        onFilter={handleFilter}
        onReset={handleFilterReset}
      />

      <BaseTable
        tableId="cycle-count-sessions-table"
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

      <CreateCycleCountModal
        open={isCreateOpen}
        warehouses={warehouses}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={session => {
          void loadSessions();
          setSelectedSessionId(session.id);
          setIsDetailOpen(true);
        }}
      />

      <CycleCountDetailDrawer
        open={isDetailOpen}
        sessionId={selectedSessionId}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedSessionId(null);
        }}
        onUpdated={() => {
          void loadSessions();
        }}
      />
    </div>
  );
};
