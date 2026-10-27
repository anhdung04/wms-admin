import {
  BranchesOutlined,
  EyeOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { Button, Space, Tabs, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { OutboundStatus } from '~/api/outbound/types';
import type { OutboundType } from '~/api/outbound/types';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { OutboundModalsRef } from './components';
import { OutboundModals } from './components';
import { OutboundSummaryBar } from './components/outbound-summary-bar';
import { CreateWaveModal } from './components/wave/create-wave-modal';
import { WaveDetailDrawer } from './components/wave/wave-detail-drawer';
import { WaveTabView } from './components/wave/wave-tab-view';
import { useOutbound } from './hooks/use-outbound';

const statusColor: Record<string, string> = {
  [OutboundStatus.PENDING]: 'default',
  [OutboundStatus.ALLOCATED]: 'processing',
  [OutboundStatus.PARTIALLY_ALLOCATED]: 'warning',
  [OutboundStatus.BACKORDER]: 'orange',
  [OutboundStatus.PICKED]: 'purple',
  [OutboundStatus.PACKED]: 'cyan',
  [OutboundStatus.SHIPPED]: 'success',
  [OutboundStatus.COMPLETED]: 'success',
  [OutboundStatus.CANCELLED]: 'error',
};

const OutboundView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.CREATE);
  const canView = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.VIEW);
  const canAllocate = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.ALLOCATE);
  const canPick = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.PICK);
  const canPack = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.PACK);
  const canShip = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.SHIP);
  const canCancel = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.CANCEL);
  const canWave = permissionCodes.includes(PERMISSION_CODES.OUTBOUND.WAVE);

  const [activeTab, setActiveTab] = useState<'outbound' | 'wave'>('outbound');
  const { data, isLoading, total, page, setPage, loadData } = useOutbound();
  const modalsRef = useRef<OutboundModalsRef>(null);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);

  // Wave selection & modal states
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectedRows, setSelectedRows] = useState<OutboundType[]>([]);
  const [createWaveOpen, setCreateWaveOpen] = useState(false);
  const [selectedWaveId, setSelectedWaveId] = useState<string | null>(null);
  const [waveDetailOpen, setWaveDetailOpen] = useState(false);

  useEffect(() => {
    warehouseApi.getOptions().then(setWarehouses).catch(() => setWarehouses([]));
  }, []);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: t('outbound.fields.warehouse'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'status',
        name: t('outbound.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: Object.values(OutboundStatus).map(status => ({
          value: status,
          name: t(`outbound.status.${status}`),
        })),
      },
    ],
    [t, warehouses],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        warehouseId: (values.warehouseId as string) || undefined,
        status: (values.status as OutboundType['status']) || undefined,
      }));
    },
    [setPage],
  );

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({
      pageIndex: PAGE_INDEX,
      pageSize: prev.pageSize,
    }));
  }, [setPage]);

  // Check if selected rows can be batched into a Wave
  const waveEligibility = useMemo(() => {
    if (selectedRows.length < 2) {
      return { eligible: false, message: 'Cần chọn ít nhất 2 phiếu xuất' };
    }
    const firstWh = selectedRows[0].warehouseId;
    const sameWarehouse = selectedRows.every(r => r.warehouseId === firstWh);
    if (!sameWarehouse) {
      return { eligible: false, message: 'Tất cả phiếu xuất phải thuộc cùng một kho' };
    }
    const allAllocated = selectedRows.every(
      r =>
        r.status === OutboundStatus.ALLOCATED ||
        r.status === OutboundStatus.PARTIALLY_ALLOCATED,
    );
    if (!allAllocated) {
      return {
        eligible: false,
        message: 'Các phiếu xuất phải ở trạng thái Đã phân bổ (ALLOCATED)',
      };
    }
    const anyAlreadyOnWave = selectedRows.some(r => !!r.waveId);
    if (anyAlreadyOnWave) {
      return {
        eligible: false,
        message: 'Có phiếu xuất đã thuộc một đợt lấy hàng khác',
      };
    }
    return { eligible: true, message: '' };
  }, [selectedRows]);

  const columns: ColumnsType<OutboundType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 65,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('outbound.fields.referenceNumber'),
      dataIndex: 'referenceNumber',
      key: 'referenceNumber',
      render: (val, record) => (
        <a
          className="font-medium text-blue-600 hover:underline"
          onClick={() => modalsRef.current?.openDetailDrawer(record.id)}
        >
          {val}
        </a>
      ),
    },
    {
      title: t('outbound.fields.warehouse'),
      key: 'warehouse',
      render: (_: unknown, record) =>
        record.warehouse
          ? `${record.warehouse.code} - ${record.warehouse.name}`
          : '—',
    },
    {
      title: t('outbound.fields.customer'),
      key: 'customer',
      ellipsis: true,
      render: (_: unknown, record) =>
        record.customer ? `${record.customer.code} - ${record.customer.name}` : '-',
    },
    {
      title: t('outbound.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: string) => (
        <Tag color={statusColor[status] ?? 'default'}>
          {t(`outbound.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: 'Đợt Wave',
      key: 'waveId',
      width: 140,
      align: 'center',
      render: (_v, record) =>
        record.waveId ? (
          <Tag
            color="gold"
            className="cursor-pointer font-medium hover:opacity-80"
            onClick={() => {
              setSelectedWaveId(record.waveId!);
              setWaveDetailOpen(true);
            }}
          >
            {record.wave?.code || 'Đợt nhặt'}
          </Tag>
        ) : (
          <span className="text-gray-300">-</span>
        ),
    },
    {
      title: t('outbound.fields.requestedShipDate'),
      dataIndex: 'requestedShipDate',
      key: 'requestedShipDate',
      width: 130,
      render: val => val ?? '-',
    },
    {
      title: t('outbound.fields.shippedDate'),
      dataIndex: 'shippedDate',
      key: 'shippedDate',
      width: 150,
      render: val => (val ? new Date(val).toLocaleString() : '-'),
    },
    {
      title: t('common.action'),
      key: 'action',
      fixed: 'right',
      width: 80,
      align: 'center',
      render: (_value, record) => (
        <Space>
          {canView && (
            <Tooltip title={t('common.view')}>
              <Button
                size="small"
                type="primary"
                icon={<EyeOutlined />}
                onClick={() => modalsRef.current?.openDetailDrawer(record.id)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  const handleWaveCreated = (createdWave: { id: string }) => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
    void loadData();
    setSelectedWaveId(createdWave.id);
    setWaveDetailOpen(true);
  };

  return (
    <div className="space-y-4">
      <BaseCard
        title={t('outbound.title')}
        extra={
          canCreate && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => modalsRef.current?.openCreateModal()}
            >
              {t('outbound.actions.create')}
            </Button>
          )
        }
      >
        <Tabs
          activeKey={activeTab}
          onChange={k => {
            const nextTab = k as 'outbound' | 'wave';
            setActiveTab(nextTab);
            if (nextTab === 'outbound') {
              void loadData();
            }
          }}
          items={[
            {
              key: 'outbound',
              label: t('outbound.wave.tabOutbound'),
              children: (
                <div className="space-y-4">
                  <BaseFilter
                    filters={filters}
                    isLoading={isLoading}
                    onFilter={handleFilter}
                    onReset={handleFilterReset}
                  />
                  <OutboundSummaryBar data={data} total={total} />

                  {/* Floating Action Bar when Outbounds are Selected */}
                  {selectedRows.length > 0 && (
                    <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-300 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-amber-900">
                          Đã chọn
{' '}
<strong>{selectedRows.length}</strong>
{' '}
phiếu xuất kho
                        </span>
                        {!waveEligibility.eligible && (
                          <span className="text-xs text-red-600">
(
{waveEligibility.message}
)
                          </span>
                        )}
                      </div>
                      <Space>
                        <Button
                          size="small"
                          onClick={() => {
                            setSelectedRowKeys([]);
                            setSelectedRows([]);
                          }}
                        >
                          Bỏ chọn
                        </Button>
                        {canWave && (
                          <Button
                            type="primary"
                            icon={<BranchesOutlined />}
                            disabled={!waveEligibility.eligible}
                            style={{
                              backgroundColor: waveEligibility.eligible ? '#fa8c16' : undefined,
                              borderColor: waveEligibility.eligible ? '#fa8c16' : undefined,
                            }}
                            onClick={() => setCreateWaveOpen(true)}
                          >
                            {t('outbound.wave.actions.createWave')}
{' '}
(
{selectedRows.length}
)
                          </Button>
                        )}
                      </Space>
                    </div>
                  )}

                  <BaseTable
                    tableId="outbound-list"
                    data={data}
                    total={total}
                    isLoading={isLoading}
                    columns={columns}
                    rowKey="id"
                    rowSelection={{
                      selectedRowKeys,
                      onChange: (keys, rows) => {
                        setSelectedRowKeys(keys);
                        setSelectedRows(rows);
                      },
                    }}
                    pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
                    onPageChange={(pageIndex, pageSize) =>
                      setPage(prev => ({ ...prev, pageIndex, pageSize }))
                    }
                  />
                </div>
              ),
            },
            {
              key: 'wave',
              label: t('outbound.wave.tabWave'),
              children: <WaveTabView active={activeTab === 'wave'} />,
            },
          ]}
        />

        <OutboundModals
          ref={modalsRef}
          onSuccess={loadData}
          permissions={{
            allocate: canAllocate,
            pick: canPick,
            pack: canPack,
            ship: canShip,
            cancel: canCancel,
          }}
        />

        {/* Create Wave Modal */}
        {createWaveOpen && (
          <CreateWaveModal
            open={createWaveOpen}
            selectedOutbounds={selectedRows}
            onClose={() => setCreateWaveOpen(false)}
            onSuccess={handleWaveCreated}
          />
        )}

        {/* Wave Detail Drawer */}
        {waveDetailOpen && selectedWaveId && (
          <WaveDetailDrawer
            open={waveDetailOpen}
            waveId={selectedWaveId}
            onClose={() => {
              setWaveDetailOpen(false);
              setSelectedWaveId(null);
            }}
            onUpdated={() => void loadData()}
          />
        )}
      </BaseCard>
    </div>
  );
};

export default OutboundView;
