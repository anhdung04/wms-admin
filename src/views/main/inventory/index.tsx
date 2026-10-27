import {
  DownloadOutlined,
  EditOutlined,
  LockOutlined,
  PlusOutlined,
  SwapOutlined,
  UnlockOutlined,
} from '@ant-design/icons';
import { Button, message, Space, Tabs, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import { InventoryStatus } from '~/api/inventory/types';
import type { InventoryType } from '~/api/inventory/types';
import { locationApi } from '~/api/location';
import type { LocationType } from '~/api/location/types';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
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
import type { InventoryModalsRef } from './components';
import { CycleCountTab, InventoryModals } from './components';
import { InventoryTransactionsTab } from './components/inventory-transactions-tab';
import { useInventory } from './hooks/use-inventory';

const statusColor: Record<string, string> = {
  [InventoryStatus.GOOD]: 'success',
  [InventoryStatus.QA_HOLD]: 'warning',
  [InventoryStatus.DAMAGED]: 'error',
};

const InventoryView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canAdjust = permissionCodes.includes(PERMISSION_CODES.INVENTORY.ADJUST);
  const canMove = permissionCodes.includes(PERMISSION_CODES.INVENTORY.MOVE);
  const canHold = permissionCodes.includes(PERMISSION_CODES.INVENTORY.HOLD);

  const { data, isLoading, total, page, setPage, loadData } = useInventory();
  const modalsRef = useRef<InventoryModalsRef>(null);
  const [activeTab, setActiveTab] = useState<'balances' | 'transactions' | 'cycle-count'>('balances');
  const [isExporting, setIsExporting] = useState(false);

  const [products, setProducts] = useState<ProductType[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [locations, setLocations] = useState<LocationType[]>([]);
  const [filterWarehouseId, setFilterWarehouseId] = useState<string>();

  useEffect(() => {
    productApi.getOptions().then(setProducts).catch(() => setProducts([]));
    warehouseApi.getOptions().then(setWarehouses).catch(() => setWarehouses([]));
  }, []);

  useEffect(() => {
    locationApi
      .getOptions(filterWarehouseId ? { warehouseId: filterWarehouseId } : {})
      .then(setLocations)
      .catch(() => setLocations([]));
  }, [filterWarehouseId]);

  const productLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) map.set(product.id, `${product.sku} - ${product.name}`);
    return map;
  }, [products]);

  const warehouseLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const warehouse of warehouses) map.set(warehouse.id, `${warehouse.code} - ${warehouse.name}`);
    return map;
  }, [warehouses]);

  const locationLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const location of locations) map.set(location.id, `${location.code} - ${location.name}`);
    return map;
  }, [locations]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: t('inventory.fields.warehouse'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'productId',
        name: t('inventory.fields.product'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: products.map(item => ({
          value: item.id,
          name: `${item.sku} - ${item.name}`,
        })),
      },
      {
        key: 'locationId',
        name: t('inventory.fields.location'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: locations.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'inventoryStatus',
        name: t('inventory.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: Object.values(InventoryStatus).map(status => ({
          value: status,
          name: t(`inventory.status.${status}`),
        })),
      },
    ],
    [t, warehouses, products, locations, filterWarehouseId],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      const warehouseId = typeof values.warehouseId === 'string' ? values.warehouseId : undefined;
      setFilterWarehouseId(warehouseId);
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        warehouseId,
        productId: typeof values.productId === 'string' ? values.productId : undefined,
        locationId: typeof values.locationId === 'string' ? values.locationId : undefined,
        inventoryStatus: (values.inventoryStatus as InventoryType['inventoryStatus']) || undefined,
      }));
    },
    [setPage],
  );

  const handleFilterReset = useCallback(() => {
    setFilterWarehouseId(undefined);
    setPage(prev => ({ pageIndex: PAGE_INDEX, pageSize: prev.pageSize }));
  }, [setPage]);

  const handleExportExcel = useCallback(async () => {
    try {
      setIsExporting(true);
      const res = await inventoryApi.exportExcel({
        warehouseId: page.warehouseId,
        productId: page.productId,
        locationId: page.locationId,
        inventoryStatus: page.inventoryStatus,
      });
      if (res.fileUrl) {
        message.success(t('inventory.messages.exportSuccess', { defaultValue: 'Xuất file Excel thành công' }));
        window.open(res.fileUrl, '_blank');
      }
    } catch (error) {
      console.error(error);
      message.error(t('inventory.messages.exportFailed', { defaultValue: 'Xuất file Excel thất bại' }));
    } finally {
      setIsExporting(false);
    }
  }, [page.warehouseId, page.productId, page.locationId, page.inventoryStatus, t]);

  const resolveProductLabel = (record: InventoryType) => {
    if (record.product) return `${record.product.sku} - ${record.product.name}`;
    return productLabelById.get(record.productId) || '—';
  };

  const resolveWarehouseLabel = (record: InventoryType) => {
    if (record.warehouse) {
      return record.warehouse.name
        ? `${record.warehouse.code} - ${record.warehouse.name}`
        : record.warehouse.code;
    }
    return warehouseLabelById.get(record.warehouseId) || '—';
  };

  const resolveLocationLabel = (record: InventoryType) => {
    if (record.location) {
      return record.location.name
        ? `${record.location.code} - ${record.location.name}`
        : record.location.code;
    }
    return locationLabelById.get(record.locationId) || '—';
  };

  const columns: ColumnsType<InventoryType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('inventory.fields.status'),
      dataIndex: 'inventoryStatus',
      key: 'inventoryStatus',
      width: 120,
      render: (status: string) => (
        <Tag color={statusColor[status] || 'default'}>{t(`inventory.status.${status}`, { defaultValue: status })}</Tag>
      ),
    },
    {
      title: t('inventory.fields.warehouse'),
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      width: 160,
      ellipsis: true,
      render: (_value, record) => resolveWarehouseLabel(record),
    },
    {
      title: t('inventory.fields.product'),
      dataIndex: 'productId',
      key: 'productId',
      ellipsis: true,
      render: (_value, record) => resolveProductLabel(record),
    },
    {
      title: t('inventory.fields.location'),
      dataIndex: 'locationId',
      key: 'locationId',
      width: 180,
      ellipsis: true,
      render: (_value, record) => resolveLocationLabel(record),
    },
    {
      title: t('inventory.fields.lpn', { defaultValue: 'Số LPN' }),
      dataIndex: 'lpnId',
      key: 'lpnId',
      width: 180,
      ellipsis: true,
      render: (_value, record) => record.lpn?.lpnNumber || '—',
    },
    {
      title: t('inventory.fields.quantity'),
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      align: 'right',
    },
    {
      title: t('inventory.fields.batchNumber'),
      dataIndex: 'batchNumber',
      key: 'batchNumber',
      width: 130,
      render: (value?: string | null) => value || '—',
    },
    {
      title: t('inventory.fields.expiryDate'),
      dataIndex: 'expiryDate',
      key: 'expiryDate',
      width: 120,
      render: (value?: string | null) => value || '—',
    },
    {
      title: t('common.action'),
      key: 'action',
      fixed: 'right',
      width: 180,
      render: (_value, record) => {
        const isGood = record.inventoryStatus === InventoryStatus.GOOD;
        const canRelease =
          record.inventoryStatus === InventoryStatus.QA_HOLD ||
          record.inventoryStatus === InventoryStatus.DAMAGED;

        return (
          <Space size={8}>
            {canAdjust && (
              <Tooltip title={t('inventory.actions.adjust')}>
                <Button
                  size="small"
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => modalsRef.current?.openAdjustModal(record)}
                />
              </Tooltip>
            )}
            {canMove && isGood && (
              <Tooltip title={t('inventory.actions.move')}>
                <Button
                  size="small"
                  icon={<SwapOutlined />}
                  onClick={() => modalsRef.current?.openMoveModal(record)}
                />
              </Tooltip>
            )}
            {canHold && isGood && (
              <Tooltip title={t('inventory.actions.hold')}>
                <Button
                  size="small"
                  icon={<LockOutlined />}
                  onClick={() => modalsRef.current?.openHoldModal(record)}
                />
              </Tooltip>
            )}
            {canHold && canRelease && (
              <Tooltip title={t('inventory.actions.release')}>
                <Button
                  size="small"
                  icon={<UnlockOutlined />}
                  disabled={!canRelease}
                  onClick={() => modalsRef.current?.openReleaseModal(record)}
                />
              </Tooltip>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <BaseCard
        title={t('common.menu.inventory')}
        buttons={[
          {
            text: t('common.exportExcel', { defaultValue: 'Xuất Excel' }),
            icon: <DownloadOutlined />,
            type: 'default',
            loading: isExporting,
            hidden: activeTab !== 'balances',
            onClick: handleExportExcel,
          },
          {
            text: t('inventory.actions.addStock'),
            icon: <PlusOutlined />,
            type: 'primary',
            hidden: !canAdjust || activeTab !== 'balances',
            onClick: () => modalsRef.current?.openAddStockModal(),
          },
        ]}
      >
        <Tabs
          activeKey={activeTab}
          onChange={key => {
            const nextKey = key as 'balances' | 'transactions' | 'cycle-count';
            setActiveTab(nextKey);
            if (nextKey === 'balances') {
              void loadData();
            }
          }}
          items={[
            {
              key: 'balances',
              label: 'Tồn kho hiện tại (Số dư)',
              children: (
                <div className="space-y-4">
                  <BaseFilter
                    filters={filters}
                    isLoading={isLoading}
                    onFilter={handleFilter}
                    onReset={handleFilterReset}
                    onFieldChange={(fieldName, value) => {
                      if (fieldName === 'warehouseId') {
                        setFilterWarehouseId(typeof value === 'string' ? value : undefined);
                      }
                    }}
                  />
                  <BaseTable
                    tableId="inventory-list"
                    data={data}
                    total={total}
                    isLoading={isLoading}
                    columns={columns}
                    rowKey="id"
                    pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
                    onPageChange={(pageIndex, pageSize) =>
                      setPage(prev => ({ ...prev, pageIndex, pageSize }))
                    }
                  />
                </div>
              ),
            },
            {
              key: 'transactions',
              label: 'Lịch sử giao dịch (Thẻ kho)',
              children: (
                <InventoryTransactionsTab
                  active={activeTab === 'transactions'}
                  warehouses={warehouses}
                  products={products}
                />
              ),
            },
            {
              key: 'cycle-count',
              label: 'Đợt kiểm kê (Cycle Count)',
              children: (
                <CycleCountTab
                  active={activeTab === 'cycle-count'}
                  warehouses={warehouses}
                />
              ),
            },
          ]}
        />
      </BaseCard>
      <InventoryModals ref={modalsRef} onSuccess={() => void loadData()} />
    </>
  );
};

export default InventoryView;
