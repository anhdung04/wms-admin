import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExportOutlined,
  InboxOutlined,
  PrinterOutlined,
  RollbackOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import { Alert, Button, Descriptions, Drawer, Progress, Space, Table, Tabs, Tag, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { outboundApi } from '~/api/outbound';
import { OutboundStatus } from '~/api/outbound/types';
import type {
  InventoryAllocationType,
  OutboundItemType,
  OutboundType,
} from '~/api/outbound/types';
import BaseConfirmButton from '~/components/base-confirm-button';
import { printOutboundDetail } from '../utils/outbound-print';
import { AllocateModal } from './allocate-modal';
import { PackModal } from './pack-modal';
import { PickModal } from './pick-modal';
import { ShipModal } from './ship-modal';

interface OutboundDetailDrawerProps {
  open: boolean;
  outboundId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
  permissions: {
    allocate: boolean;
    pick: boolean;
    pack: boolean;
    ship: boolean;
    cancel: boolean;
  };
}

const statusColor: Record<string, string> = {
  [OutboundStatus.PENDING]: 'default',
  [OutboundStatus.ALLOCATED]: 'processing',
  [OutboundStatus.PARTIALLY_ALLOCATED]: 'warning',
  [OutboundStatus.BACKORDER]: 'orange',
  [OutboundStatus.PICKED]: 'purple',
  [OutboundStatus.PACKED]: 'cyan',
  [OutboundStatus.SHIPPED]: 'success',
  [OutboundStatus.COMPLETED]: 'success',
  [OutboundStatus.CANCELLED]: 'error',
};

export const OutboundDetailDrawer = ({
  open,
  outboundId,
  onClose,
  onUpdated,
  permissions,
}: OutboundDetailDrawerProps) => {
  const { t } = useTranslation();
  const [detail, setDetail] = useState<OutboundType | null>(null);
  const [allocations, setAllocations] = useState<InventoryAllocationType[]>([]);
  const [loading, setLoading] = useState(false);

  const [allocateOpen, setAllocateOpen] = useState(false);
  const [pickOpen, setPickOpen] = useState(false);
  const [packOpen, setPackOpen] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!outboundId) return;
    setLoading(true);
    try {
      const [data, allocs] = await Promise.all([
        outboundApi.detail(outboundId),
        outboundApi.allocations(outboundId).catch(() => []),
      ]);
      setDetail(data);
      setAllocations(Array.isArray(allocs) ? allocs : []);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('outbound.messages.loadDetailError'));
      setDetail(null);
      setAllocations([]);
    } finally {
      setLoading(false);
    }
  }, [outboundId, t]);

  useEffect(() => {
    if (open && outboundId) {
      void loadDetail();
    } else {
      setDetail(null);
      setAllocations([]);
    }
  }, [open, outboundId, loadDetail]);

  const handleUpdated = (updated: OutboundType) => {
    setDetail(updated);
    outboundApi
      .allocations(updated.id)
      .then(res => setAllocations(Array.isArray(res) ? res : []))
      .catch(() => setAllocations([]));
    onUpdated?.();
  };

  const handleDeallocate = async () => {
    if (!detail) return;
    try {
      const updated = await outboundApi.deallocate(detail.id);
      message.success(t('outbound.messages.deallocateSuccess'));
      handleUpdated(updated);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('outbound.messages.deallocateError'));
    }
  };

  const handleCancel = async () => {
    if (!detail) return;
    try {
      const updated = await outboundApi.cancel(detail.id);
      message.success(t('outbound.messages.cancelSuccess'));
      handleUpdated(updated);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('outbound.messages.cancelError'));
    }
  };

  const isTerminal =
    detail?.status === OutboundStatus.SHIPPED ||
    detail?.status === OutboundStatus.COMPLETED ||
    detail?.status === OutboundStatus.CANCELLED;

  const canAllocate =
    permissions.allocate &&
    (detail?.status === OutboundStatus.PENDING ||
      detail?.status === OutboundStatus.PARTIALLY_ALLOCATED ||
      detail?.status === OutboundStatus.BACKORDER);

  const canDeallocate =
    permissions.allocate &&
    (detail?.status === OutboundStatus.ALLOCATED ||
      detail?.status === OutboundStatus.PARTIALLY_ALLOCATED);

  const canPick =
    permissions.pick &&
    (detail?.status === OutboundStatus.ALLOCATED ||
      detail?.status === OutboundStatus.PARTIALLY_ALLOCATED);

  const canPack =
    permissions.pack && detail?.status === OutboundStatus.PICKED;

  const canShip =
    permissions.ship &&
    (detail?.status === OutboundStatus.PACKED || detail?.status === OutboundStatus.PICKED);

  const itemColumns: ColumnsType<OutboundItemType> = [
    {
      title: t('common.index'),
      width: 50,
      render: (_v, _r, index) => index + 1,
    },
    {
      title: t('outbound.fields.product'),
      key: 'product',
      render: (_v, record) =>
        record.product ? `${record.product.sku} - ${record.product.name}` : '—',
    },
    {
      title: t('outbound.fields.uom'),
      key: 'uom',
      width: 80,
      render: (_v, record) => record.uom?.abbreviation || record.uom?.name || '—',
    },
    {
      title: t('outbound.fields.requestedQuantity'),
      dataIndex: 'requestedQuantity',
      key: 'requestedQuantity',
      width: 90,
      align: 'right',
    },
    {
      title: t('outbound.fields.allocatedQuantity'),
      dataIndex: 'allocatedQuantity',
      key: 'allocatedQuantity',
      width: 90,
      align: 'right',
      render: qty => (
        <span className={qty > 0 ? 'text-blue-600 font-semibold' : 'text-gray-400'}>
          {qty}
        </span>
      ),
    },
    {
      title: t('outbound.fields.pickedQuantity'),
      dataIndex: 'pickedQuantity',
      key: 'pickedQuantity',
      width: 90,
      align: 'right',
      render: qty => (
        <span className={qty > 0 ? 'text-purple-600 font-semibold' : 'text-gray-400'}>
          {qty}
        </span>
      ),
    },
    {
      title: t('outbound.fields.shippedQuantity'),
      dataIndex: 'shippedQuantity',
      key: 'shippedQuantity',
      width: 90,
      align: 'right',
      render: qty => (
        <span className={qty > 0 ? 'text-green-600 font-semibold' : 'text-gray-400'}>
          {qty}
        </span>
      ),
    },
    {
      title: t('outbound.fields.backorderQuantity'),
      key: 'backorderQuantity',
      width: 110,
      align: 'right',
      render: (_v, record: OutboundItemType) => {
        const bo =
          (record.backorderQuantity ?? 0) > 0
            ? record.backorderQuantity
            : Math.max(
                0,
                record.requestedQuantity -
                  (record.shippedQuantity || record.pickedQuantity || record.allocatedQuantity || 0),
              );
        return bo > 0 ? (
          <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
            {bo}
          </span>
        ) : (
          <span className="text-gray-400">0</span>
        );
      },
    },
    {
      title: t('outbound.fields.progress'),
      key: 'progress',
      width: 140,
      render: (_v, record) => {
        const percent = record.requestedQuantity
          ? Math.min(100, Math.round((record.pickedQuantity / record.requestedQuantity) * 100))
          : 0;
        return (
          <Progress
            percent={percent}
            size="small"
            status={percent === 100 ? 'success' : 'active'}
          />
        );
      },
    },
  ];

  const allocationColumns: ColumnsType<InventoryAllocationType> = [
    {
      title: '#',
      key: 'index',
      width: 50,
      align: 'center',
      render: (_v, _r, index) => index + 1,
    },
    {
      title: t('outbound.fields.product'),
      key: 'product',
      render: (_v, record) => {
        const p = record.inventory?.product || record.outboundItem?.product;
        return p ? `${p.sku} - ${p.name}` : '-';
      },
    },
    {
      title: 'Vị trí kệ',
      key: 'location',
      width: 140,
      render: (_v, record) => (
        <Tag color="cyan" className="font-semibold">
          {record.location?.code || '—'}
        </Tag>
      ),
    },
    {
      title: 'Số lô / HSD',
      key: 'batch',
      width: 170,
      render: (_v, record) => (
        <div className="text-xs">
          <div>{record.inventory?.batchNumber || 'Không có lô'}</div>
          {record.inventory?.expiryDate && (
            <div className="text-gray-400">
HSD:
{record.inventory.expiryDate}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Số lượng phân bổ',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 140,
      align: 'right',
      render: qty => <span className="font-semibold text-blue-600">{qty}</span>,
    },
    {
      title: t('outbound.fields.status'),
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: status => {
        const colorMap: Record<string, string> = {
          ALLOCATED: 'blue',
          PICKED: 'purple',
          SHIPPED: 'green',
          DEALLOCATED: 'default',
        };
        const labelMap: Record<string, string> = {
          ALLOCATED: 'Chờ lấy hàng',
          PICKED: 'Đã lấy hàng',
          SHIPPED: 'Đã xuất kho',
          DEALLOCATED: 'Đã hủy',
        };
        return <Tag color={colorMap[status] || 'default'}>{labelMap[status] || status}</Tag>;
      },
    },
  ];

  return (
    <Drawer
      title={
        <div className="flex items-center gap-3">
          <span>{t('outbound.detailTitle')}</span>
          {detail && (
            <Tag color={statusColor[detail.status] ?? 'default'}>
              {t(`outbound.status.${detail.status}`, { defaultValue: detail.status })}
            </Tag>
          )}
        </div>
      }
      open={open}
      onClose={onClose}
      width={960}
      extra={
        detail && (
          <Space wrap>
            <Button
              icon={<PrinterOutlined />}
              onClick={() => printOutboundDetail(detail, t('outbound.title'))}
            >
              {t('outbound.actions.print')}
            </Button>

            {canAllocate && (
              <Button
                type="primary"
                icon={<ShoppingCartOutlined />}
                onClick={() => setAllocateOpen(true)}
              >
                {t('outbound.actions.allocate')}
              </Button>
            )}

            {canDeallocate && (
              <BaseConfirmButton
                confirmTitle={t('outbound.confirm.deallocate')}
                onConfirm={handleDeallocate}
                icon={<RollbackOutlined />}
                type="default"
                danger
                showChildren
              >
                {t('outbound.actions.deallocate')}
              </BaseConfirmButton>
            )}

            {canPick && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => setPickOpen(true)}
                style={{ backgroundColor: '#722ed1', borderColor: '#722ed1' }}
              >
                {t('outbound.actions.pick')}
              </Button>
            )}

            {canPack && (
              <Button
                type="primary"
                icon={<InboxOutlined />}
                onClick={() => setPackOpen(true)}
                style={{ backgroundColor: '#13c2c2', borderColor: '#13c2c2' }}
              >
                {t('outbound.actions.pack')}
              </Button>
            )}

            {canShip && (
              <Button
                type="primary"
                icon={<ExportOutlined />}
                onClick={() => setShipOpen(true)}
                style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              >
                {t('outbound.actions.ship')}
              </Button>
            )}

            {permissions.cancel && !isTerminal && (
              <BaseConfirmButton
                confirmTitle={t('outbound.confirm.cancel')}
                onConfirm={handleCancel}
                icon={<CloseCircleOutlined />}
                type="default"
                danger
                showChildren
              >
                {t('outbound.actions.cancel')}
              </BaseConfirmButton>
            )}
          </Space>
        )
      }
    >
      {detail && (
        <div className="space-y-6">
          <Descriptions
            title={t('outbound.fields.outboundInfo')}
            bordered
            size="small"
            column={{ xs: 1, sm: 2, md: 3 }}
          >
            <Descriptions.Item label={t('outbound.fields.referenceNumber')}>
              <span className="font-semibold text-blue-600">{detail.referenceNumber}</span>
            </Descriptions.Item>
            <Descriptions.Item label={t('outbound.fields.warehouse')}>
              {detail.warehouse
                ? `${detail.warehouse.code} - ${detail.warehouse.name}`
                : detail.warehouseId}
            </Descriptions.Item>
            <Descriptions.Item label={t('outbound.fields.customer')}>
              {detail.customer
                ? `${detail.customer.code} - ${detail.customer.name}`
                : '-'}
            </Descriptions.Item>
            <Descriptions.Item label={t('outbound.fields.status')}>
              <Tag color={statusColor[detail.status] ?? 'default'}>
                {t(`outbound.status.${detail.status}`, { defaultValue: detail.status })}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label={t('outbound.fields.requestedShipDate')}>
              {detail.requestedShipDate ?? '-'}
            </Descriptions.Item>
            <Descriptions.Item label={t('outbound.fields.shippedDate')}>
              {detail.shippedDate ? new Date(detail.shippedDate).toLocaleString() : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Đợt Wave">
              {detail.waveId ? (
                <Tag color="gold" className="font-semibold">
                  {detail.wave?.code || 'Đã thuộc đợt Wave'}
                </Tag>
              ) : (
                <span className="text-gray-400">Chưa gom đợt</span>
              )}
            </Descriptions.Item>
            <Descriptions.Item label={t('outbound.fields.note')} span={2}>
              {detail.note ?? '-'}
            </Descriptions.Item>
          </Descriptions>

          {(() => {
            const totalBackorder =
              detail.items?.reduce(
                (acc, item) => acc + (item.backorderQuantity || 0),
                0,
              ) || 0;
            const isPartiallyAllocated =
              detail.status === OutboundStatus.PARTIALLY_ALLOCATED;
            const isBackorder = detail.status === OutboundStatus.BACKORDER;
            const totalShortfall =
              detail.items?.reduce((acc, item) => {
                const short = Math.max(
                  0,
                  item.requestedQuantity -
                    (item.shippedQuantity || item.pickedQuantity || item.allocatedQuantity || 0) -
                    (item.backorderQuantity || 0),
                );
                return acc + short;
              }, 0) || 0;

            const displayQty = totalBackorder > 0 ? totalBackorder : totalShortfall;

            if (totalBackorder > 0 || isPartiallyAllocated || isBackorder || displayQty > 0) {
              return (
                <Alert
                  type="warning"
                  showIcon
                  className="rounded-lg shadow-sm"
                  message={
                    totalBackorder > 0 || isBackorder
                      ? `Đơn hàng đang có ${displayQty} sản phẩm nợ (Backorder)`
                      : `Đơn hàng phân bổ một phần (Thiếu tồn kho ${displayQty} sản phẩm)`
                  }
                  description={
                    totalBackorder > 0 || isBackorder
                      ? `Hệ thống ghi nhận nợ khách ${displayQty} sản phẩm (Backorder). Khi có lô hàng mới nhập kho (Inbound / Putaway), hệ thống sẽ ưu tiên phân bổ bù cho đơn này.`
                      : `Tồn kho hiện tại không đủ đáp ứng toàn bộ (${displayQty} sản phẩm chưa được cấp phát). Bạn có thể nhặt phần đã phân bổ trước hoặc chờ nhập thêm hàng rồi bấm "Phân bổ tồn kho" lại.`
                  }
                />
              );
            }
            return null;
          })()}

          <Tabs
            defaultActiveKey="items"
            onChange={key => {
              if (key === 'allocations' && detail?.id) {
                outboundApi
                  .allocations(detail.id)
                  .then(res => setAllocations(Array.isArray(res) ? res : []))
                  .catch(() => setAllocations([]));
              } else if (key === 'items' && detail?.id) {
                outboundApi
                  .detail(detail.id)
                  .then(setDetail)
                  .catch(() => {});
              }
            }}
            items={[
              {
                key: 'items',
                label: `Danh sách sản phẩm (${detail.items?.length || 0})`,
                children: (
                  <Table
                    rowKey="id"
                    dataSource={detail.items ?? []}
                    columns={itemColumns}
                    pagination={false}
                    size="small"
                    bordered
                  />
                ),
              },
              {
                key: 'allocations',
                label: `Vị trí phân bổ tồn kho (${allocations.length})`,
                children: (
                  <Table
                    rowKey="id"
                    dataSource={allocations}
                    columns={allocationColumns}
                    pagination={false}
                    size="small"
                    bordered
                    locale={{ emptyText: 'Chưa có phân bổ tồn kho' }}
                  />
                ),
              },
            ]}
          />

          {allocateOpen && (
            <AllocateModal
              open={allocateOpen}
              outboundId={detail.id}
              onClose={() => setAllocateOpen(false)}
              onSuccess={handleUpdated}
            />
          )}

          {pickOpen && (
            <PickModal
              open={pickOpen}
              outboundId={detail.id}
              warehouseId={detail.warehouseId}
              onClose={() => setPickOpen(false)}
              onSuccess={handleUpdated}
            />
          )}

          {packOpen && (
            <PackModal
              open={packOpen}
              outbound={detail}
              onClose={() => setPackOpen(false)}
              onSuccess={handleUpdated}
            />
          )}

          {shipOpen && (
            <ShipModal
              open={shipOpen}
              outbound={detail}
              onClose={() => setShipOpen(false)}
              onSuccess={handleUpdated}
            />
          )}
        </div>
      )}
    </Drawer>
  );
};
