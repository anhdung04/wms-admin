import { EditOutlined, PlayCircleOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LevelType } from '~/api/level/types';
import type { RackType } from '~/api/rack/types';
import { rackApi } from '~/api/rack';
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
import type { LevelModalsRef } from './components';
import { LevelModals } from './components';
import { useLevel } from './hooks/use-level';

const LevelView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.CREATE);
  const canUpdate = permissionCodes.includes(PERMISSION_CODES.SETTING_WAREHOUSE.UPDATE);

  const { data, isLoading, total, page, setPage, loadData, active, inactive } = useLevel();
  const modalsRef = useRef<LevelModalsRef>(null);
  const [racks, setRacks] = useState<RackType[]>([]);

  useEffect(() => {
    rackApi.getOptions().then(setRacks).catch(() => setRacks([]));
  }, []);

  const rackNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const rack of racks) {
      map.set(rack.id, `${rack.code} - ${rack.name}`);
    }
    return map;
  }, [racks]);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'rackId',
        name: t('masterData.level.fields.rack'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: racks.map(rack => ({
          value: rack.id,
          name: `${rack.code} - ${rack.name}`,
        })),
      },
      {
        key: 'search',
        name: t('masterData.level.fields.search'),
        type: enumData.FILTER_TYPE.INPUT.key,
      },
      {
        key: 'status',
        name: t('masterData.level.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: [
          { value: WarehouseStatus.ACTIVE, name: t('masterData.level.status.ACTIVE') },
          { value: WarehouseStatus.INACTIVE, name: t('masterData.level.status.INACTIVE') },
        ],
      },
    ],
    [t, racks],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        rackId: typeof values.rackId === 'string' ? values.rackId : undefined,
        search: typeof values.search === 'string' ? values.search.trim() || undefined : undefined,
        status: (values.status as LevelType['status']) || undefined,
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

  const columns: ColumnsType<LevelType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('masterData.level.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={status === WarehouseStatus.ACTIVE ? 'success' : 'default'}>
          {t(`masterData.level.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('masterData.level.fields.rack'),
      dataIndex: 'rackId',
      key: 'rackId',
      ellipsis: true,
      render: (_value, record) =>
        record.rack
          ? `${record.rack.code} - ${record.rack.name}`
          : rackNameById.get(record.rackId) || '—',
    },
    {
      title: t('masterData.level.fields.code'),
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: t('masterData.level.fields.name'),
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
                  ? t('masterData.level.actions.deactivate')
                  : t('masterData.level.actions.activate')
              }
              confirmTitle={
                record.status === WarehouseStatus.ACTIVE
                  ? t('masterData.level.confirm.deactivate')
                  : t('masterData.level.confirm.activate')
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
        title={t('common.menu.level')}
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
          tableId="master-data-level"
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
      <LevelModals ref={modalsRef} defaultRackId={page.rackId} onSuccess={() => void loadData()} />
    </>
  );
};

export default LevelView;
