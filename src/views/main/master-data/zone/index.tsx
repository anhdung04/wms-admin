import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { WarehouseType } from '~/api/warehouse/types';
import { WarehouseStatus } from '~/api/warehouse/types';
import { warehouseApi } from '~/api/warehouse';
import type { ZoneType } from '~/api/zone/types';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { ZoneModalsRef } from './components';
import { ZoneModals } from './components';
import { useZone } from './hooks/use-zone';

const ZoneView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useZone();
  const modalsRef = useRef<ZoneModalsRef>(null);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);

  useEffect(() => {
    warehouseApi.getOptions().then(setWarehouses).catch(() => setWarehouses([]));
  }, []);

  const warehouseNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const wh of warehouses) {
      map.set(wh.id, `${wh.code} - ${wh.name}`);
    }
    return map;
  }, [warehouses]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: t('masterData.zone.fields.warehouse'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(wh => ({
          value: wh.id,
          name: `${wh.code} - ${wh.name}`,
        })),
      },
      {
        key: 'search',
        name: t('masterData.zone.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'status',
        name: t('masterData.zone.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: WarehouseStatus.ACTIVE, name: t('masterData.zone.status.ACTIVE') },
          { value: WarehouseStatus.INACTIVE, name: t('masterData.zone.status.INACTIVE') },
        ],
      },
    ],
    [t, warehouses],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        warehouseId: typeof values.warehouseId === 'string' ? values.warehouseId : undefined,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        status: (values.status as ZoneType['status']) || undefined,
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

  const columns: ColumnsType<ZoneType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.zone.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === WarehouseStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.zone.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.zone.fields.warehouse'),
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      ellipsis: true,
      render: (_value, record) =>
        record.warehouse
          ? `${record.warehouse.code} - ${record.warehouse.name}`
          : warehouseNameById.get(record.warehouseId) || '—',
    },
    {
      title: t('masterData.zone.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.zone.fields.name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: t('masterData.zone.fields.description'),
      dataIndex: 'description',
      key: 'description',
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
              icon={record.status === WarehouseStatus.ACTIVE ? <StopOutlined /> : <PlayCircleOutlined />}
              tooltip={
                record.status === WarehouseStatus.ACTIVE
                  ? t('masterData.zone.actions.deactivate')
                  : t('masterData.zone.actions.activate')
              }
              confirmTitle={
                record.status === WarehouseStatus.ACTIVE
                  ? t('masterData.zone.confirm.deactivate')
                  : t('masterData.zone.confirm.activate')
              }
              type="default"
              danger={record.status === WarehouseStatus.ACTIVE}
              onConfirm={() => {
                if (record.status === WarehouseStatus.ACTIVE) {
                  void inactive(record.id);
                } else {
                  void active(record.id);
                }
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
        title={t('common.menu.zone')}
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
          tableId="master-data-zone"
          data={data}
          total={total}
          isLoading={isLoading}
          columns={columns}
          rowKey="id"
          pagination={{
            current: page.pageIndex,
            pageSize: page.pageSize,
          }}
          onPageChange={(pageIndex, pageSize) => {
            setPage(prev => ({ ...prev, pageIndex, pageSize }));
          }}
        />
      </BaseCard>
      <ZoneModals
        ref={modalsRef}
        defaultWarehouseId={page.warehouseId}
        onSuccess={() => void loadData()}
      />
    </>
  );
};

export default ZoneView;
