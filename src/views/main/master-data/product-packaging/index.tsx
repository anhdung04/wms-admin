import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import type { ProductPackagingType } from '~/api/product-packaging/types';
import { uomApi } from '~/api/uom';
import { CatalogStatus } from '~/api/uom/types';
import type { UomType } from '~/api/uom/types';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { ProductPackagingModalsRef } from './components';
import { ProductPackagingModals } from './components';
import { useProductPackaging } from './hooks/use-product-packaging';

const ProductPackagingView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_PRODUCT_PACKAGING.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_PRODUCT_PACKAGING.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useProductPackaging();
  const modalsRef = useRef<ProductPackagingModalsRef>(null);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [uoms, setUoms] = useState<UomType[]>([]);

  useEffect(() => {
    productApi.getOptions().then(setProducts).catch(() => setProducts([]));
    uomApi.getOptions().then(setUoms).catch(() => setUoms([]));
  }, []);

  const productLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) map.set(product.id, `${product.sku} - ${product.name}`);
    return map;
  }, [products]);

  const uomLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const uom of uoms) map.set(uom.id, `${uom.abbreviation} - ${uom.name}`);
    return map;
  }, [uoms]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'productId',
        name: t('masterData.productPackaging.fields.product'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: products.map(item => ({
          value: item.id,
          name: `${item.sku} - ${item.name}`,
        })),
      },
      {
        key: 'status',
        name: t('masterData.productPackaging.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: CatalogStatus.ACTIVE, name: t('masterData.productPackaging.status.ACTIVE') },
          { value: CatalogStatus.INACTIVE, name: t('masterData.productPackaging.status.INACTIVE') },
        ],
      },
    ],
    [t, products],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        productId: typeof values.productId === 'string' ? values.productId : undefined,
        status: (values.status as ProductPackagingType['status']) || undefined,
      }));
    },
    [setPage],
  );

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({ pageIndex: PAGE_INDEX, pageSize: prev.pageSize }));
  }, [setPage]);

  const resolveProductLabel = (record: ProductPackagingType) => {
    if (record.product) return `${record.product.sku} - ${record.product.name}`;
    return productLabelById.get(record.productId) || record.productId;
  };

  const resolveUomLabel = (record: ProductPackagingType) => {
    if (record.uom) return `${record.uom.abbreviation} - ${record.uom.name}`;
    return uomLabelById.get(record.uomId) || record.uomId;
  };

  const columns: ColumnsType<ProductPackagingType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.productPackaging.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => (
        <Tag color={status === CatalogStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.productPackaging.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.productPackaging.fields.product'),
      dataIndex: 'productId',
      key: 'productId',
      ellipsis: true,
      render: (_value, record) => resolveProductLabel(record),
    },
    {
      title: t('masterData.productPackaging.fields.uom'),
      dataIndex: 'uomId',
      key: 'uomId',
      width: 160,
      render: (_value, record) => resolveUomLabel(record),
    },
    {
      title: t('masterData.productPackaging.fields.unitsInBaseUom'),
      dataIndex: 'unitsInBaseUom',
      key: 'unitsInBaseUom',
      width: 140,
      align: 'right',
    },
    {
      title: t('masterData.productPackaging.fields.barcode'),
      dataIndex: 'barcode',
      key: 'barcode',
      width: 160,
      render: (barcode?: string | null) => barcode || '—',
    },
    {
      title: t('common.action'),
      key: 'action',
      fixed: 'right',
      width: 140,
      render: (_value, record) => (
        <Space size={8}>
          {canUpdate && (
            <Tooltip title={t('common.edit')}>
              <Button
                size="small"
                type="primary"
                icon={<EditOutlined />}
                onClick={() => modalsRef.current?.openUpdateModal(record)}
              />
            </Tooltip>
          )}
          {canUpdate && (
            <BaseConfirmButton
              icon={record.status === CatalogStatus.ACTIVE ? <StopOutlined /> : <PlayCircleOutlined />}
              tooltip={
                record.status === CatalogStatus.ACTIVE
                  ? t('masterData.productPackaging.actions.deactivate')
                  : t('masterData.productPackaging.actions.activate')
              }
              confirmTitle={
                record.status === CatalogStatus.ACTIVE
                  ? t('masterData.productPackaging.confirm.deactivate')
                  : t('masterData.productPackaging.confirm.activate')
              }
              type="default"
              danger={record.status === CatalogStatus.ACTIVE}
              onConfirm={() => {
                if (record.status === CatalogStatus.ACTIVE) void inactive(record.id);
                else void active(record.id);
              }}
            />
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <BaseCard
        title={t('common.menu.productPackaging')}
        buttons={[
          {
            text: t('common.add'),
            icon: <PlusOutlined />,
            type: 'primary',
            hidden: !canCreate,
            onClick: () => modalsRef.current?.openCreateModal(),
          },
        ]}
      >
        <BaseFilter filters={filters} isLoading={isLoading} onFilter={handleFilter} onReset={handleFilterReset} />
        <BaseTable
          tableId="master-data-product-packaging"
          data={data}
          total={total}
          isLoading={isLoading}
          columns={columns}
          rowKey="id"
          pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
          onPageChange={(pageIndex, pageSize) => setPage(prev => ({ ...prev, pageIndex, pageSize }))}
        />
      </BaseCard>
      <ProductPackagingModals ref={modalsRef} onSuccess={() => void loadData()} />
    </>
  );
};

export default ProductPackagingView;
