import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AisleType } from '~/api/aisle/types';
import { aisleApi } from '~/api/aisle';
import type { RackType } from '~/api/rack/types';
import { WarehouseStatus } from '~/api/warehouse/types';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseConfirmButton from '~/components/base-confirm-button';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { RackModalsRef } from './components';
import { RackModals } from './components';
import { useRack } from './hooks/use-rack';

const RackView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useRack();
  const modalsRef = useRef<RackModalsRef>(null);
  const [aisles, setAisles] = useState<AisleType[]>([]);

  useEffect(() => {
    aisleApi.getOptions().then(setAisles).catch(() => setAisles([]));
  }, []);

  const aisleNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const aisle of aisles) {
      map.set(aisle.id, `${aisle.code} - ${aisle.name}`);
    }
    return map;
  }, [aisles]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'aisleId',
        name: t('masterData.rack.fields.aisle'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: aisles.map(aisle => ({
          value: aisle.id,
          name: `${aisle.code} - ${aisle.name}`,
        })),
      },
      {
        key: 'search',
        name: t('masterData.rack.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'status',
        name: t('masterData.rack.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: WarehouseStatus.ACTIVE, name: t('masterData.rack.status.ACTIVE') },
          { value: WarehouseStatus.INACTIVE, name: t('masterData.rack.status.INACTIVE') },
        ],
      },
    ],
    [t, aisles],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        aisleId: typeof values.aisleId === 'string' ? values.aisleId : undefined,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        status: (values.status as RackType['status']) || undefined,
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

  const columns: ColumnsType<RackType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.rack.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === WarehouseStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.rack.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.rack.fields.aisle'),
      dataIndex: 'aisleId',
      key: 'aisleId',
      ellipsis: true,
      render: (_value, record) =>
        record.aisle
          ? `${record.aisle.code} - ${record.aisle.name}`
          : aisleNameById.get(record.aisleId) || '—',
    },
    {
      title: t('masterData.rack.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.rack.fields.name'),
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
                  ? t('masterData.rack.actions.deactivate')
                  : t('masterData.rack.actions.activate')
              }
              confirmTitle={
                record.status === WarehouseStatus.ACTIVE
                  ? t('masterData.rack.confirm.deactivate')
                  : t('masterData.rack.confirm.activate')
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
        title={t('common.menu.rack')}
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
          tableId="master-data-rack"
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
      <RackModals ref={modalsRef} defaultAisleId={page.aisleId} onSuccess={() => void loadData()} />
    </>
  );
};

export default RackView;
