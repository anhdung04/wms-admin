import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AisleType } from '~/api/aisle/types';
import { WarehouseStatus } from '~/api/warehouse/types';
import type { ZoneType } from '~/api/zone/types';
import { zoneApi } from '~/api/zone';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { AisleModalsRef } from './components';
import { AisleModals } from './components';
import { useAisle } from './hooks/use-aisle';

const AisleView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useAisle();
  const modalsRef = useRef<AisleModalsRef>(null);
  const [zones, setZones] = useState<ZoneType[]>([]);

  useEffect(() => {
    zoneApi.getOptions().then(setZones).catch(() => setZones([]));
  }, []);

  const zoneNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const zone of zones) {
      map.set(zone.id, `${zone.code} - ${zone.name}`);
    }
    return map;
  }, [zones]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'zoneId',
        name: t('masterData.aisle.fields.zone'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: zones.map(zone => ({
          value: zone.id,
          name: `${zone.code} - ${zone.name}`,
        })),
      },
      {
        key: 'search',
        name: t('masterData.aisle.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'status',
        name: t('masterData.aisle.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: WarehouseStatus.ACTIVE, name: t('masterData.aisle.status.ACTIVE') },
          { value: WarehouseStatus.INACTIVE, name: t('masterData.aisle.status.INACTIVE') },
        ],
      },
    ],
    [t, zones],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        zoneId: typeof values.zoneId === 'string' ? values.zoneId : undefined,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        status: (values.status as AisleType['status']) || undefined,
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

  const columns: ColumnsType<AisleType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.aisle.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === WarehouseStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.aisle.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.aisle.fields.zone'),
      dataIndex: 'zoneId',
      key: 'zoneId',
      ellipsis: true,
      render: (_value, record) =>
        record.zone
          ? `${record.zone.code} - ${record.zone.name}`
          : zoneNameById.get(record.zoneId) || '—',
    },
    {
      title: t('masterData.aisle.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.aisle.fields.name'),
      dataIndex: 'name',
      key: 'name',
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
                  ? t('masterData.aisle.actions.deactivate')
                  : t('masterData.aisle.actions.activate')
              }
              confirmTitle={
                record.status === WarehouseStatus.ACTIVE
                  ? t('masterData.aisle.confirm.deactivate')
                  : t('masterData.aisle.confirm.activate')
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
        title={t('common.menu.aisle')}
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
          tableId="master-data-aisle"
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
      <AisleModals ref={modalsRef} defaultZoneId={page.zoneId} onSuccess={() => void loadData()} />
    </>
  );
};

export default AisleView;
