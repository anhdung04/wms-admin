import type { ColumnsType } from 'antd/es/table';
import { Tag } from 'antd';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import type { InventoryTransactionType } from '~/api/inventory/types';
import type { ProductType } from '~/api/product/types';
import type { WarehouseType } from '~/api/warehouse/types';
import { PAGE_INDEX, PAGE_SIZE } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';

interface InventoryTransactionsTabProps {
  warehouses: WarehouseType[];
  products: ProductType[];
  active?: boolean;
}

interface FilterState {
  pageIndex: number;
  pageSize: number;
  warehouseId?: string;
  productId?: string;
  transactionType?: string;
}

const typeColorMap: Record<string, string> = {
  ADJUSTMENT: 'blue',
  MOVEMENT: 'cyan',
  HOLD: 'orange',
  RELEASE: 'green',
  PACK: 'purple',
};

const typeLabelMap: Record<string, string> = {
  ADJUSTMENT: 'Điều chỉnh tồn kho',
  MOVEMENT: 'Chuyển vị trí',
  HOLD: 'Cách ly tồn kho (Hold)',
  RELEASE: 'Mở cách ly (Release)',
  PACK: 'Đóng gói thùng xuất',
};

export const InventoryTransactionsTab = ({
  warehouses,
  products,
  active,
}: InventoryTransactionsTabProps) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<InventoryTransactionType[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState<FilterState>({
    pageIndex: PAGE_INDEX,
    pageSize: PAGE_SIZE,
  });

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await inventoryApi.listTransactions({
        pageIndex: page.pageIndex,
        pageSize: page.pageSize,
        warehouseId: page.warehouseId,
        productId: page.productId,
        transactionType: page.transactionType,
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
    void loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    if (active) {
      void loadTransactions();
    }
  }, [active, loadTransactions]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: t('inventory.fields.warehouse', { defaultValue: 'Kho hàng' }),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'productId',
        name: t('inventory.fields.product', { defaultValue: 'Sản phẩm' }),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: products.map(item => ({
          value: item.id,
          name: `${item.sku} - ${item.name}`,
        })),
      },
      {
        key: 'transactionType',
        name: 'Loại giao dịch',
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: 'ADJUSTMENT', name: 'Điều chỉnh tồn kho (ADJUSTMENT)' },
          { value: 'MOVEMENT', name: 'Chuyển vị trí (MOVEMENT)' },
          { value: 'HOLD', name: 'Cách ly tồn kho (HOLD)' },
          { value: 'RELEASE', name: 'Mở cách ly (RELEASE)' },
          { value: 'PACK', name: 'Đóng gói thùng xuất (PACK)' },
        ],
      },
    ],
    [t, warehouses, products],
  );

  const handleFilter = useCallback((values: Record<string, unknown>) => {
    setPage(prev => ({
      ...prev,
      pageIndex: PAGE_INDEX,
      warehouseId: typeof values.warehouseId === 'string' ? values.warehouseId : undefined,
      productId: typeof values.productId === 'string' ? values.productId : undefined,
      transactionType: typeof values.transactionType === 'string' ? values.transactionType : undefined,
    }));
  }, []);

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({
      pageIndex: PAGE_INDEX,
      pageSize: prev.pageSize,
    }));
  }, []);

  const columns: ColumnsType<InventoryTransactionType> = [
    {
      title: '#',
      key: 'index',
      width: 55,
      align: 'center',
      render: (_v, _r, i) => (page.pageIndex - 1) * page.pageSize + i + 1,
    },
    {
      title: 'Thời gian',
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: 165,
      render: val => (val ? dayjs(val).format('YYYY-MM-DD HH:mm:ss') : '—'),
    },
    {
      title: 'Loại biến động',
      dataIndex: 'transactionType',
      key: 'transactionType',
      width: 170,
      render: (type: string) => (
        <Tag color={typeColorMap[type] || 'default'} className="font-medium">
          {typeLabelMap[type] || type}
        </Tag>
      ),
    },
    {
      title: 'Kho',
      key: 'warehouse',
      width: 130,
      render: (_v, r) => r.warehouse?.code || '—',
    },
    {
      title: 'Sản phẩm',
      key: 'product',
      width: 220,
      render: (_v, r) =>
        r.product ? (
          <div className="truncate">
            <span className="font-semibold text-blue-600 mr-1">{r.product.sku}</span>
            <span className="text-xs text-gray-400">
(
{r.product.name}
)
            </span>
          </div>
        ) : (
          '—'
        ),
    },
    {
      title: 'Vị trí (Từ ➔ Đến)',
      key: 'locations',
      width: 180,
      render: (_v, r) => (
        <div className="text-sm font-mono whitespace-nowrap">
          <span className="text-gray-400">{r.fromLocation?.code || '—'}</span>
          <span className="mx-1.5 text-gray-400">➔</span>
          <span className="font-medium text-emerald-500">{r.toLocation?.code || '—'}</span>
        </div>
      ),
    },
    {
      title: 'Biến động',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 110,
      align: 'right',
      render: (qty: number) => {
        if (qty > 0) {
          return <span className="font-bold text-emerald-500">
+
{qty}
                 </span>;
        }
        if (qty < 0) {
          return <span className="font-bold text-rose-500">{qty}</span>;
        }
        return <span className="text-gray-400">0</span>;
      },
    },
    {
      title: 'Tồn (Trước ➔ Sau)',
      key: 'balance',
      width: 150,
      align: 'center',
      render: (_v, r) =>
        r.beforeQty !== null && r.beforeQty !== undefined && r.afterQty !== null && r.afterQty !== undefined ? (
          <span className="text-xs font-mono bg-gray-500/10 px-2 py-0.5 rounded border border-gray-400/20 whitespace-nowrap">
            {r.beforeQty}
{' '}
➔
{r.afterQty}
          </span>
        ) : (
          '—'
        ),
    },
    {
      title: 'Ghi chú / Mã chứng từ',
      dataIndex: 'notes',
      key: 'notes',
      minWidth: 180,
      render: (notes?: string, r?: InventoryTransactionType) => (
        <span className="text-xs text-gray-400 font-mono">
          {notes || r?.referenceType || '—'}
        </span>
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
      <BaseTable
        tableId="inventory-transactions-list"
        data={data}
        total={total}
        isLoading={loading}
        columns={columns}
        rowKey="id"
        scroll={{ x: 1250 }}
        pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
        onPageChange={(pageIndex, pageSize) =>
          setPage(prev => ({ ...prev, pageIndex, pageSize }))
        }
      />
    </div>
  );
};
