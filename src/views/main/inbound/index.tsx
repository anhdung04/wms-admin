import { EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InboundType } from '~/api/inbound/types';
import { InboundStatus } from '~/api/inbound/types';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';
import { PAGE_INDEX } from '~/common/constants/page';
import { enumData } from '~/common/enums/enumData';
import { PERMISSION_CODES } from '~/common/helpers/permission.helper';
import BaseCard from '~/components/base-card';
import BaseFilter from '~/components/base-filter/BaseFilter';
import type { IFilter } from '~/components/base-filter/BaseFilter';
import BaseTable from '~/components/base-table';
import { useAccountStore } from '~/store';
import type { InboundModalsRef } from './components';
import { InboundModals } from './components';
import { InboundSummaryBar } from './components/inbound-summary-bar';
import { useInbound } from './hooks/use-inbound';

const statusColor: Record<string, string> = {
  [InboundStatus.PLANNED]: 'default',
  [InboundStatus.RECEIVING]: 'processing',
  [InboundStatus.RECEIVED]: 'blue',
  [InboundStatus.PUTAWAY]: 'orange',
  [InboundStatus.COMPLETED]: 'success',
  [InboundStatus.CANCELLED]: 'error',
};

const InboundView = () => {
  const { t } = useTranslation();
  const permissionCodes = useAccountStore(state => state.permissionCodes ?? []);
  const canCreate = permissionCodes.includes(PERMISSION_CODES.INBOUND.CREATE);
  const canView = permissionCodes.includes(PERMISSION_CODES.INBOUND.VIEW);
  const canReceive = permissionCodes.includes(PERMISSION_CODES.INBOUND.RECEIVE);
  const canQc = permissionCodes.includes(PERMISSION_CODES.INBOUND.QC);
  const canPutaway = permissionCodes.includes(PERMISSION_CODES.INBOUND.PUTAWAY);
  const canCancel = permissionCodes.includes(PERMISSION_CODES.INBOUND.CANCEL);

  const { data, isLoading, total, page, setPage, loadData } = useInbound();
  const modalsRef = useRef<InboundModalsRef>(null);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);

  useEffect(() => {
    warehouseApi.getOptions().then(setWarehouses).catch(() => setWarehouses([]));
  }, []);

  const filters: IFilter[] = useMemo(
    () => [
      {
        key: 'warehouseId',
        name: t('inbound.fields.warehouse'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: warehouses.map(item => ({
          value: item.id,
          name: `${item.code} - ${item.name}`,
        })),
      },
      {
        key: 'status',
        name: t('inbound.fields.status'),
        type: enumData.FILTER_TYPE.SELECT.key,
        selectOptions: Object.values(InboundStatus).map(status => ({
          value: status,
          name: t(`inbound.status.${status}`),
        })),
      },
    ],
    [t, warehouses],
  );

  const handleFilter = useCallback(
    (values: Record<string, unknown>) => {
      setPage(prev => ({
        ...prev,
        pageIndex: PAGE_INDEX,
        warehouseId: (values.warehouseId as string) || undefined,
        status: (values.status as InboundType['status']) || undefined,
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

  const columns: ColumnsType<InboundType> = [
    {
      title: t('common.index'),
      key: 'index',
      width: 72,
      render: (_value, _record, index) => (page.pageIndex - 1) * page.pageSize + index + 1,
    },
    {
      title: t('inbound.fields.referenceNumber'),
      dataIndex: 'referenceNumber',
      key: 'referenceNumber',
    },
    {
      title: t('inbound.fields.warehouse'),
      key: 'warehouse',
      render: (_: unknown, record) =>
        record.warehouse
          ? `${record.warehouse.code} - ${record.warehouse.name}`
          : record.warehouseId,
    },
    {
      title: t('inbound.fields.supplier'),
      key: 'supplier',
      ellipsis: true,
      render: (_: unknown, record) =>
        record.supplier ? `${record.supplier.code} - ${record.supplier.name}` : '-',
    },
    {
      title: t('inbound.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: string) => (
        <Tag color={statusColor[status] ?? 'default'}>
          {t(`inbound.status.${status}`, { defaultValue: status })}
        </Tag>
      ),
    },
    {
      title: t('inbound.fields.plannedArrivalDate'),
      dataIndex: 'plannedArrivalDate',
      key: 'plannedArrivalDate',
      width: 130,
    },
    {
      title: t('common.action'),
      key: 'action',
      fixed: 'right',
      width: 120,
      render: (_value, record) => (
        <Space>
          {canView && (
            <Tooltip title={t('common.view')}>
              <Button
                size="small"
                type="primary"
                icon={<EyeOutlined />}
                onClick={() => modalsRef.current?.openDetailDrawer(record.id)}
              />
            </Tooltip>
          )}
          {canCreate && record.status === InboundStatus.PLANNED && (
            <Tooltip title={t('common.edit')}>
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => modalsRef.current?.openUpdateModal(record.id)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <BaseCard
      title={t('inbound.title')}
      extra={
        canCreate && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => modalsRef.current?.openCreateModal()}>
            {t('inbound.actions.create')}
          </Button>
        )
      }
    >
      <BaseFilter filters={filters} isLoading={isLoading} onFilter={handleFilter} onReset={handleFilterReset} />
      <InboundSummaryBar data={data} total={total} />
      <BaseTable
        tableId="inbound-list"
        data={data}
        total={total}
        isLoading={isLoading}
        columns={columns}
        rowKey="id"
        pagination={{ current: page.pageIndex, pageSize: page.pageSize }}
        onPageChange={(pageIndex, pageSize) => setPage(prev => ({ ...prev, pageIndex, pageSize }))}
      />
      <InboundModals
        ref={modalsRef}
        onSuccess={loadData}
        permissions={{
          receive: canReceive,
          qc: canQc,
          putaway: canPutaway,
          cancel: canCancel,
        }}
      />
    </BaseCard>
  );
};

export default InboundView;
