import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { CarrierType } from '~/api/carrier/types';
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
import type { CarrierModalsRef } from './components';
import { CarrierModals } from './components';
import { useCarrier } from './hooks/use-carrier';

const CarrierView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_CARRIER.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_CARRIER.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useCarrier();
  const modalsRef = useRef<CarrierModalsRef>(null);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'search',
        name: t('masterData.carrier.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'status',
        name: t('masterData.carrier.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: CatalogStatus.ACTIVE, name: t('masterData.carrier.status.ACTIVE') },
          { value: CatalogStatus.INACTIVE, name: t('masterData.carrier.status.INACTIVE') },
        ],
      },
    ],
    [t],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        status: (values.status as CarrierType['status']) || undefined,
      }));
    },
    [setPage],
  );

  const handleFilterReset = useCallback(() => {
    setPage(prev => ({ pageIndex: PAGE_INDEX, pageSize: prev.pageSize }));
  }, [setPage]);

  const columns: ColumnsType<CarrierType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.carrier.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === CatalogStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.carrier.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.carrier.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.carrier.fields.name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: t('masterData.carrier.fields.contactInfo'),
      dataIndex: 'contactInfo',
      key: 'contactInfo',
      ellipsis: true,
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
                  ? t('masterData.carrier.actions.deactivate')
                  : t('masterData.carrier.actions.activate')
              }
              confirmTitle={
                record.status === CatalogStatus.ACTIVE
                  ? t('masterData.carrier.confirm.deactivate')
                  : t('masterData.carrier.confirm.activate')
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
        title={t('common.menu.carrier')}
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
          tableId="master-data-carrier"
          data={data}
          total={total}
          isLoading={isLoading}
          columns={columns}
          rowKey="id"
          pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
          onPageChange={(pageIndex, pageSize) => setPage(prev => ({ ...prev, pageIndex, pageSize }))}
        />
      </BaseCard>
      <CarrierModals ref={modalsRef} onSuccess={() => void loadData()} />
    </>
  );
};

export default CarrierView;
