import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  InboxOutlined,
  PrinterOutlined,
  SafetyCertificateOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { Button, Descriptions, Drawer, Space, Table, Tag, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import { InboundStatus } from '~/api/inbound/types';
import type { InboundItemType, InboundType, InboundStatusType } from '~/api/inbound/types';
import BaseConfirmButton from '~/components/base-confirm-button';
import { printInboundDetail } from '../utils/inbound-print';
import { PutawayModal } from './putaway-modal';
import { QcModal } from './qc-modal';
import { ReceiveLineModal } from './receive-line-modal';

interface InboundDetailDrawerProps {
  open: boolean;
  inboundId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
  permissions: {
    receive: boolean;
    qc: boolean;
    putaway: boolean;
    cancel: boolean;
  };
}

const statusColor: Record<string, string> = {
  [InboundStatus.PLANNED]: 'default',
  [InboundStatus.RECEIVING]: 'processing',
  [InboundStatus.RECEIVED]: 'blue',
  [InboundStatus.PUTAWAY]: 'orange',
  [InboundStatus.COMPLETED]: 'success',
  [InboundStatus.CANCELLED]: 'error',
};

export const InboundDetailDrawer = ({
  open,
  inboundId,
  onClose,
  onUpdated,
  permissions,
}: InboundDetailDrawerProps) => {
  const { t } = useTranslation();
  const [detail, setDetail] = useState<InboundType | null>(null);
  const [loading, setLoading] = useState(false);
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [qcOpen, setQcOpen] = useState(false);
  const [putawayOpen, setPutawayOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!inboundId) return;
    setLoading(true);
    try {
      const data = await inboundApi.detail(inboundId);
      setDetail(data);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.loadDetailError'));
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [inboundId, t]);

  useEffect(() => {
    if (open && inboundId) {
      void loadDetail();
    } else {
      setDetail(null);
    }
  }, [open, inboundId, loadDetail]);

  const handleDetailRefresh = (updated: InboundType) => {
    setDetail(updated);
    onUpdated?.();
  };

  const handleStartReceiving = async () => {
    if (!detail) return;
    try {
      const updated = await inboundApi.startReceiving(detail.id);
      setDetail(updated);
      message.success(t('inbound.messages.startReceivingSuccess'));
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.startReceivingError'));
    }
  };

  const handleComplete = async () => {
    if (!detail) return;
    try {
      const updated = await inboundApi.complete(detail.id);
      setDetail(updated);
      message.success(t('inbound.messages.completeSuccess'));
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.completeError'));
    }
  };

  const handleCancel = async () => {
    if (!detail) return;
    try {
      const updated = await inboundApi.cancel(detail.id);
      setDetail(updated);
      message.success(t('inbound.messages.cancelSuccess'));
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.cancelError'));
    }
  };

  const itemColumns: ColumnsType<InboundItemType> = [
    {
      title: t('inbound.fields.product'),
      key: 'product',
      render: (_: unknown, row) =>
        row.product ? `${row.product.sku} - ${row.product.name}` : row.productId,
    },
    {
      title: t('inbound.fields.uom'),
      key: 'uom',
      render: (_: unknown, row) => row.uom?.abbreviation || row.uom?.name || row.uomId,
    },
    {
      title: t('inbound.fields.plannedQuantity'),
      dataIndex: 'plannedQuantity',
      key: 'plannedQuantity',
    },
    {
      title: t('inbound.fields.receivedQuantity'),
      dataIndex: 'receivedQuantity',
      key: 'receivedQuantity',
    },
    {
      title: t('inbound.fields.batchNumber'),
      dataIndex: 'batchNumber',
      key: 'batchNumber',
    },
    {
      title: t('inbound.fields.expiryDate'),
      dataIndex: 'expiryDate',
      key: 'expiryDate',
    },
  ];

  const canCancel =
    permissions.cancel &&
    detail &&
    (detail.status === InboundStatus.PLANNED || detail.status === InboundStatus.RECEIVING) &&
    !(detail.items ?? []).some(item => item.receivedQuantity > 0);

  const showReceive =
    permissions.receive && detail?.status === InboundStatus.RECEIVING;
  const showQc =
    permissions.qc &&
    detail &&
    ([InboundStatus.RECEIVING, InboundStatus.RECEIVED, InboundStatus.PUTAWAY] as InboundStatusType[]).includes(
      detail.status,
    );
  const showPutaway =
    permissions.putaway &&
    detail &&
    ([InboundStatus.RECEIVED, InboundStatus.PUTAWAY] as InboundStatusType[]).includes(detail.status);
  const showComplete = permissions.putaway && detail?.status === InboundStatus.PUTAWAY;

  return (
    <>
      <Drawer
        title={t('inbound.detailTitle')}
        width={880}
        open={open}
        onClose={onClose}
        destroyOnClose
        loading={loading}
        extra={
          detail && (
            <Space wrap>
              {permissions.receive && detail.status === InboundStatus.PLANNED && (
                <Button type="primary" icon={<InboxOutlined />} onClick={() => void handleStartReceiving()}>
                  {t('inbound.actions.startReceiving')}
                </Button>
              )}
              {showReceive && (
                <Button type="primary" icon={<SwapOutlined />} onClick={() => setReceiveOpen(true)}>
                  {t('inbound.actions.receiveLine')}
                </Button>
              )}
              {showQc && (
                <Button icon={<SafetyCertificateOutlined />} onClick={() => setQcOpen(true)}>
                  {t('inbound.actions.qc')}
                </Button>
              )}
              {showPutaway && (
                <Button icon={<SwapOutlined />} onClick={() => setPutawayOpen(true)}>
                  {t('inbound.actions.putaway')}
                </Button>
              )}
              {showComplete && (
                <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => void handleComplete()}>
                  {t('inbound.actions.complete')}
                </Button>
              )}
              <Button
                icon={<PrinterOutlined />}
                onClick={() => detail && printInboundDetail(detail, t('inbound.detailTitle'))}
              >
                {t('inbound.actions.print')}
              </Button>
              {canCancel && (
                <BaseConfirmButton
                  icon={<CloseCircleOutlined />}
                  tooltip={t('inbound.actions.cancel')}
                  confirmTitle={t('inbound.confirm.cancel')}
                  onConfirm={() => void handleCancel()}
                />
              )}
            </Space>
          )
        }
      >
        {detail && (
          <>
            <Descriptions bordered size="small" column={2} className="mb-4">
              <Descriptions.Item label={t('inbound.fields.referenceNumber')}>
                {detail.referenceNumber}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.fields.status')}>
                <Tag color={statusColor[detail.status] ?? 'default'}>
                  {t(`inbound.status.${detail.status}`, { defaultValue: detail.status })}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.fields.warehouse')}>
                {detail.warehouse
                  ? `${detail.warehouse.code} - ${detail.warehouse.name}`
                  : detail.warehouseId}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.fields.supplier')}>
                {detail.supplier
                  ? `${detail.supplier.code} - ${detail.supplier.name}`
                  : detail.supplierId || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.fields.plannedArrivalDate')}>
                {detail.plannedArrivalDate || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.fields.receivedDate')}>
                {detail.receivedDate
                  ? new Date(detail.receivedDate).toLocaleString()
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.fields.note')} span={2}>
                {detail.note || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Table
              size="small"
              rowKey="id"
              pagination={false}
              dataSource={detail.items ?? []}
              columns={itemColumns}
              className="mb-4"
            />

            <Descriptions bordered size="small" column={2} title={t('inbound.audit.title')}>
              <Descriptions.Item label={t('inbound.audit.createdDate')}>
                {detail.createdDate ? new Date(detail.createdDate).toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.audit.updatedDate')}>
                {detail.updatedDate ? new Date(detail.updatedDate).toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.audit.createdBy')}>
                {detail.createdBy || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={t('inbound.audit.updatedBy')}>
                {detail.updatedBy || '-'}
              </Descriptions.Item>
            </Descriptions>
          </>
        )}
      </Drawer>

      <ReceiveLineModal
        open={receiveOpen}
        inbound={detail}
        onClose={() => setReceiveOpen(false)}
        onSuccess={handleDetailRefresh}
      />
      <QcModal
        open={qcOpen}
        inbound={detail}
        onClose={() => setQcOpen(false)}
        onSuccess={handleDetailRefresh}
      />
      <PutawayModal
        open={putawayOpen}
        inbound={detail}
        onClose={() => setPutawayOpen(false)}
        onSuccess={handleDetailRefresh}
      />
    </>
  );
};
