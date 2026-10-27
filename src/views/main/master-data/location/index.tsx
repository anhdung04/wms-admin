import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LevelType } from '~/api/level/types';
import { levelApi } from '~/api/level';
import type { LocationType } from '~/api/location/types';
import { LocationStatus, LocationTypeEnum } from '~/api/location/types';
import type { WarehouseType } from '~/api/warehouse/types';
import { warehouseApi } from '~/api/warehouse';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { LocationModalsRef } from './components';
import { LocationModals } from './components';
import { useLocation } from './hooks/use-location';

const LocationView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useLocation();
  const modalsRef = useRef<LocationModalsRef>(null);
  const [levels, setLevels] = useState<LevelType[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);

  useEffect(() => {
    levelApi.getOptions().then(setLevels).catch(() => setLevels([]));
    warehouseApi.getOptions().then(setWarehouses).catch(() => setWarehouses([]));
  }, []);

  const levelNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const level of levels) {
      map.set(level.id, `${level.code} - ${level.name}`);
    }
    return map;
  }, [levels]);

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
        name: t('masterData.location.fields.warehouse'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(wh => ({
          value: wh.id,
          name: `${wh.code} - ${wh.name}`,
        })),
      },
      {
        key: 'levelId',
        name: t('masterData.location.fields.level'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: levels.map(level => ({
          value: level.id,
          name: `${level.code} - ${level.name}`,
        })),
      },
      {
        key: 'search',
        name: t('masterData.location.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'locationType',
        name: t('masterData.location.fields.locationType'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: Object.values(LocationTypeEnum).map(value => ({
          value,
          name: t(`masterData.location.locationType.${value}`),
        })),
      },
      {
        key: 'status',
        name: t('masterData.location.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: LocationStatus.ACTIVE, name: t('masterData.location.status.ACTIVE') },
          { value: LocationStatus.INACTIVE, name: t('masterData.location.status.INACTIVE') },
        ],
      },
    ],
    [t, levels, warehouses],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        warehouseId: typeof values.warehouseId === 'string' ? values.warehouseId : undefined,
        levelId: typeof values.levelId === 'string' ? values.levelId : undefined,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        locationType: (values.locationType as LocationType['locationType']) || undefined,
        status: (values.status as LocationType['status']) || undefined,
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

  const columns: ColumnsType<LocationType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.location.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === LocationStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.location.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.location.fields.warehouse'),
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      ellipsis: true,
      render: (_value, record) =>
        record.warehouse
          ? `${record.warehouse.code} - ${record.warehouse.name}`
          : warehouseNameById.get(record.warehouseId) || '—',
    },
    {
      title: t('masterData.location.fields.level'),
      dataIndex: 'levelId',
      key: 'levelId',
      ellipsis: true,
      render: (_value, record) =>
        record.level
          ? `${record.level.code} - ${record.level.name}`
          : (record.levelId ? levelNameById.get(record.levelId) || '—' : '—'),
    },
    {
      title: t('masterData.location.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.location.fields.name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: t('masterData.location.fields.locationType'),
      dataIndex: 'locationType',
      key: 'locationType',
      width: 120,
      render: (locationType: string) =>
        t(`masterData.location.locationType.${locationType}`, { defaultValue: locationType }),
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
              icon={record.status === LocationStatus.ACTIVE ? <StopOutlined /> : <PlayCircleOutlined />}
              tooltip={
                record.status === LocationStatus.ACTIVE
                  ? t('masterData.location.actions.deactivate')
                  : t('masterData.location.actions.activate')
              }
              confirmTitle={
                record.status === LocationStatus.ACTIVE
                  ? t('masterData.location.confirm.deactivate')
                  : t('masterData.location.confirm.activate')
              }
              type="default"
              danger={record.status === LocationStatus.ACTIVE}
              onConfirm={() => {
                if (record.status === LocationStatus.ACTIVE) {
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
        title={t('common.menu.location')}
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
          tableId="master-data-location"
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
      <LocationModals ref={modalsRef} defaultLevelId={page.levelId} onSuccess={() => void loadData()} />
    </>
  );
};

export default LocationView;
