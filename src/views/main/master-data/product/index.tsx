import {
  DownloadOutlined,
  EditOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  StopOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, message, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CategoryType } from '~/api/category/types';
import { categoryApi } from '~/api/category';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import type { UomType } from '~/api/uom/types';
import { CatalogStatus } from '~/api/uom/types';
import { uomApi } from '~/api/uom';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { ProductModalsRef } from './components';
import { ProductModals } from './components';
import { useProduct } from './hooks/use-product';

const ProductView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_PRODUCT.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_PRODUCT.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useProduct();
  const modalsRef = useRef<ProductModalsRef>(null);
  const [uoms, setUoms] = useState<UomType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    uomApi.getOptions().then(setUoms).catch(() => setUoms([]));
    categoryApi.getOptions().then(setCategories).catch(() => setCategories([]));
  }, []);

  const uomNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const uom of uoms) map.set(uom.id, `${uom.abbreviation} - ${uom.name}`);
    return map;
  }, [uoms]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) map.set(cat.id, `${cat.code} - ${cat.name}`);
    return map;
  }, [categories]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'search',
        name: t('masterData.product.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'categoryId',
        name: t('masterData.product.fields.category'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: categories.map(cat => ({
          value: cat.id,
          name: `${cat.code} - ${cat.name}`,
        })),
      },
      {
        key: 'status',
        name: t('masterData.product.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: CatalogStatus.ACTIVE, name: t('masterData.product.status.ACTIVE') },
          { value: CatalogStatus.INACTIVE, name: t('masterData.product.status.INACTIVE') },
        ],
      },
    ],
    [t, categories],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        categoryId: typeof values.categoryId === 'string' ? values.categoryId : undefined,
        status: (values.status as ProductType['status']) || undefined,
      }));
    },
    [setPage],
  );

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({ pageIndex: PAGE_INDEX, pageSize: prev.pageSize }));
  }, [setPage]);

  const handleExportExcel = useCallback(async () => {
    try {
      setIsExporting(true);
      const res = await productApi.exportExcel({
        search: page.search,
        categoryId: page.categoryId,
        status: page.status,
      });
      if (res.fileUrl) {
        message.success(t('masterData.product.messages.exportSuccess', { defaultValue: 'Xuất file Excel thành công' }));
        window.open(res.fileUrl, '_blank');
      }
    } catch (error) {
      console.error(error);
      message.error(t('masterData.product.messages.exportFailed', { defaultValue: 'Xuất file Excel thất bại' }));
    } finally {
      setIsExporting(false);
    }
  }, [page.search, page.categoryId, page.status, t]);

  const columns: ColumnsType<ProductType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.product.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => (
        <Tag color={status === CatalogStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.product.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.product.fields.sku'),
      dataIndex: 'sku',
      key: 'sku',
      width: 140,
    },
    {
      title: t('masterData.product.fields.name'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: t('masterData.product.fields.baseUom'),
      dataIndex: 'baseUomId',
      key: 'baseUomId',
      width: 140,
      render: (_value, record) =>
        record.baseUom
          ? `${record.baseUom.abbreviation} - ${record.baseUom.name}`
          : uomNameById.get(record.baseUomId) || '—',
    },
    {
      title: t('masterData.product.fields.category'),
      dataIndex: 'categoryId',
      key: 'categoryId',
      ellipsis: true,
      render: (_value, record) =>
        record.category
          ? record.category.name
          : (record.categoryId ? categoryNameById.get(record.categoryId) || '—' : '—'),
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
                  ? t('masterData.product.actions.deactivate')
                  : t('masterData.product.actions.activate')
              }
              confirmTitle={
                record.status === CatalogStatus.ACTIVE
                  ? t('masterData.product.confirm.deactivate')
                  : t('masterData.product.confirm.activate')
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
        title={t('common.menu.product')}
        buttons={[
          {
            text: t('common.importExcel', { defaultValue: 'Nhập Excel' }),
            icon: <UploadOutlined />,
            type: 'default',
            hidden: !canCreate,
            onClick: () => modalsRef.current?.openImportModal(),
          },
          {
            text: t('common.exportExcel', { defaultValue: 'Xuất Excel' }),
            icon: <DownloadOutlined />,
            type: 'default',
            loading: isExporting,
            onClick: handleExportExcel,
          },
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
          tableId="master-data-product"
          data={data}
          total={total}
          isLoading={isLoading}
          columns={columns}
          rowKey="id"
          pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
          onPageChange={(pageIndex, pageSize) => setPage(prev => ({ ...prev, pageIndex, pageSize }))}
        />
      </BaseCard>
      <ProductModals ref={modalsRef} onSuccess={() => void loadData()} />
    </>
  );
};

export default ProductView;
