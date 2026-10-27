import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CategoryType } from '~/api/category/types';
import { categoryApi } from '~/api/category';
import { CatalogStatus } from '~/api/uom/types';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { CategoryModalsRef } from './components';
import { CategoryModals } from './components';
import { useCategory } from './hooks/use-category';

const CategoryView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_CATEGORY.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_CATEGORY.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useCategory();
  const modalsRef = useRef<CategoryModalsRef>(null);
  const [parents, setParents] = useState<CategoryType[]>([]);

  useEffect(() => {
    categoryApi.getOptions().then(setParents).catch(() => setParents([]));
  }, []);

  const parentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of parents) {
      map.set(item.id, `${item.code} - ${item.name}`);
    }
    return map;
  }, [parents]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'search',
        name: t('masterData.category.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'parentId',
        name: t('masterData.category.fields.parent'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: parents.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'status',
        name: t('masterData.category.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: CatalogStatus.ACTIVE, name: t('masterData.category.status.ACTIVE') },
          { value: CatalogStatus.INACTIVE, name: t('masterData.category.status.INACTIVE') },
        ],
      },
    ],
    [t, parents],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        parentId: typeof values.parentId === 'string' ? values.parentId : undefined,
        status: (values.status as CategoryType['status']) || undefined,
      }));
    },
    [setPage],
  );

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({ pageIndex: PAGE_INDEX, pageSize: prev.pageSize }));
  }, [setPage]);

  const columns: ColumnsType<CategoryType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.category.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === CatalogStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.category.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.category.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.category.fields.name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: t('masterData.category.fields.parent'),
      dataIndex: 'parentId',
      key: 'parentId',
      ellipsis: true,
      render: (_value, record) =>
        record.parent
          ? record.parent.name
          : (record.parentId ? parentNameById.get(record.parentId) || '—' : '—'),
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
                  ? t('masterData.category.actions.deactivate')
                  : t('masterData.category.actions.activate')
              }
              confirmTitle={
                record.status === CatalogStatus.ACTIVE
                  ? t('masterData.category.confirm.deactivate')
                  : t('masterData.category.confirm.activate')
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
        title={t('common.menu.category')}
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
          tableId="master-data-category"
          data={data}
          total={total}
          isLoading={isLoading}
          columns={columns}
          rowKey="id"
          pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
          onPageChange={(pageIndex, pageSize) => setPage(prev => ({ ...prev, pageIndex, pageSize }))}
        />
      </BaseCard>
      <CategoryModals ref={modalsRef} onSuccess={() => void loadData()} />
    </>
  );
};

export default CategoryView;
