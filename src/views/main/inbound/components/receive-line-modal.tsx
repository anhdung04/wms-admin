import { InfoCircleOutlined, SaveOutlined, WarningOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  message,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import type { InboundItemType, InboundType } from '~/api/inbound/types';
import { locationApi } from '~/api/location';
import { LocationTypeEnum } from '~/api/location/types';
import type { LocationType } from '~/api/location/types';

const INBOUND_OVER_RECEIVE_TOLERANCE_PERCENT = 10;

function maxReceivableQuantity(plannedQuantity: number): number {
  if (plannedQuantity <= 0) return 0;
  const extra = Math.ceil(
    (plannedQuantity * INBOUND_OVER_RECEIVE_TOLERANCE_PERCENT) / 100,
  );
  return plannedQuantity + extra;
}

interface ReceiveLineModalProps {
  open: boolean;
  inbound: InboundType | null;
  onClose: () => void;
  onSuccess?: (detail: InboundType) => void;
}

export const ReceiveLineModal = ({
  open,
  inbound,
  onClose,
  onSuccess,
}: ReceiveLineModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stagingLocations, setStagingLocations] = useState<LocationType[]>([]);
  const [items, setItems] = useState<InboundItemType[]>(inbound?.items ?? []);

  useEffect(() => {
    if (inbound?.items && inbound.items.length > 0) {
      setItems(inbound.items);
    }
  }, [inbound?.items]);

  const pendingItems = useMemo(
    () =>
      items.filter(
        item =>
          Number(item.receivedQuantity) <
          maxReceivableQuantity(Number(item.plannedQuantity)),
      ),
    [items],
  );

  const selectedItemId = Form.useWatch('inboundItemId', form);
  const quantityValue = Form.useWatch('quantity', form);

  const selectedItem = useMemo(
    () => items.find(row => row.id === selectedItemId),
    [items, selectedItemId],
  );

  const plannedQty = Number(selectedItem?.plannedQuantity ?? 0);
  const receivedQty = Number(selectedItem?.receivedQuantity ?? 0);
  const maxAllowed = maxReceivableQuantity(plannedQty);
  const maxCanReceive = Math.max(0, maxAllowed - receivedQty);
  const remainingPlanned = Math.max(0, plannedQty - receivedQty);

  const qtyNumber =
    typeof quantityValue === 'number'
      ? quantityValue
      : Number(quantityValue) || 0;
  const newReceivedTotal = receivedQty + qtyNumber;
  const isOverReceive = Boolean(
    selectedItem && qtyNumber > 0 && newReceivedTotal > plannedQty,
  );

  useEffect(() => {
    if (!open || !inbound) return;
    form.resetFields();

    const applyPending = (candidateItems: InboundItemType[]) => {
      const pending = candidateItems.filter(
        item =>
          Number(item.receivedQuantity) <
          maxReceivableQuantity(Number(item.plannedQuantity)),
      );
      if (pending.length === 1) {
        form.setFieldsValue({ inboundItemId: pending[0].id });
      }
    };

    if (!inbound.items || inbound.items.length === 0) {
      inboundApi
        .detail(inbound.id)
        .then(full => {
          if (full.items && full.items.length > 0) {
            setItems(full.items);
            applyPending(full.items);
          }
        })
        .catch(() => {});
    } else {
      setItems(inbound.items);
      applyPending(inbound.items);
    }

    locationApi
      .getOptions({
        warehouseId: inbound.warehouseId,
        locationType: LocationTypeEnum.STAGING,
      })
      .then(setStagingLocations)
      .catch(() => setStagingLocations([]));
  }, [open, inbound, form]);

  useEffect(() => {
    if (selectedItemId && quantityValue != null) {
      void form.validateFields(['discrepancyNote']).catch(() => {});
    }
  }, [selectedItemId, quantityValue, form]);

  const handleSubmit = async (values: {
    inboundItemId: string;
    quantity: number;
    lpnNumber?: string;
    stagingLocationId?: string;
    batchNumber?: string;
    expiryDate?: dayjs.Dayjs;
    discrepancyNote?: string;
  }) => {
    if (!inbound) return;
    setIsSubmitting(true);
    try {
      const detail = await inboundApi.receiveLine(inbound.id, {
        inboundItemId: values.inboundItemId,
        quantity: values.quantity,
        lpnNumber: values.lpnNumber?.trim() || undefined,
        stagingLocationId: values.stagingLocationId || undefined,
        batchNumber: values.batchNumber?.trim() || undefined,
        expiryDate: values.expiryDate
          ? values.expiryDate.format('YYYY-MM-DD')
          : undefined,
        discrepancyNote: values.discrepancyNote?.trim() || undefined,
      });
      message.success(t('inbound.messages.receiveSuccess'));
      onClose();
      onSuccess?.(detail);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.receiveError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title={t('inbound.receiveTitle')}
      open={open}
      onCancel={onClose}
      destroyOnClose
      footer={
        <Space>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isSubmitting}
            disabled={pendingItems.length === 0}
            onClick={() => form.submit()}
          >
            {t('inbound.actions.receive')}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {items.length === 0 ? (
          <Alert
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            style={{ marginBottom: 16 }}
            message={t('inbound.hints.noLinesInInbound', {
              defaultValue: 'Phiếu nhập chưa có dòng hàng nào',
            })}
          />
        ) : pendingItems.length === 0 ? (
          <Alert
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
            style={{ marginBottom: 16 }}
            message={t('inbound.hints.allLinesReceived', {
              defaultValue: 'Tất cả các dòng hàng đã được nhận đủ số lượng kế hoạch',
            })}
          />
        ) : null}

        <Form.Item
          name="inboundItemId"
          label={t('inbound.fields.lineItem')}
          rules={[
            { required: true, message: t('inbound.validation.lineRequired') },
          ]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            placeholder={t('inbound.placeholders.selectLine', { defaultValue: 'Chọn dòng hàng' })}
            options={pendingItems.map((item: InboundItemType) => {
              const itemMax = maxReceivableQuantity(Number(item.plannedQuantity));
              const isOver = Number(item.receivedQuantity) >= Number(item.plannedQuantity);
              return {
                value: item.id,
                label: `${item.product?.sku ?? item.productId} - ${item.product?.name ?? ''} (${item.receivedQuantity}/${item.plannedQuantity}${isOver ? ` - Max: ${itemMax}` : ''})`,
              };
            })}
          />
        </Form.Item>

        <Form.Item
          name="quantity"
          label={t('inbound.fields.receiveQuantity')}
          extra={
            selectedItem ? (
              <div className="text-xs text-gray-500 mt-1">
                <span>
                  {t('inbound.fields.plannedQuantity')}
:
<b>{plannedQty}</b>
{' '}
|
{' '}
                  {t('inbound.fields.receivedQuantity')}
:
<b>{receivedQty}</b>
{' '}
|
{' '}
                  {t('inbound.fields.maxReceivable')}
{' '}
(+
{INBOUND_OVER_RECEIVE_TOLERANCE_PERCENT}
%):
<b>{maxAllowed}</b>
                </span>
              </div>
            ) : undefined
          }
          rules={[
            {
              required: true,
              message: t('inbound.validation.quantityRequired'),
            },
            {
              validator: async (_, value) => {
                if (value == null || value === '') return;
                if (value <= 0) {
                  throw new Error(t('inbound.validation.quantityPositive'));
                }
                const itemId = form.getFieldValue('inboundItemId') as
                  | string
                  | undefined;
                const item = items.find(row => row.id === itemId);
                if (!item) return;
                const itemMax = maxReceivableQuantity(Number(item.plannedQuantity));
                const allowed = itemMax - Number(item.receivedQuantity);
                if (value > allowed) {
                  throw new Error(
                    t('inbound.validation.quantityExceedsTolerance', {
                      tolerance: INBOUND_OVER_RECEIVE_TOLERANCE_PERCENT,
                      max: Math.max(0, allowed),
                    }),
                  );
                }
              },
            },
          ]}
        >
          <InputNumber min={1} max={maxCanReceive || undefined} className="w-full" />
        </Form.Item>

        {isOverReceive && (
          <Alert
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            className="mb-4"
            message={t('inbound.hints.overReceiveAlert', {
              total: newReceivedTotal,
              planned: plannedQty,
            })}
          />
        )}

        <Form.Item
          name="discrepancyNote"
          label={
            <span>
              {t('inbound.fields.discrepancyNote')}
              {isOverReceive && <span className="text-red-500 ml-1">*</span>}
            </span>
          }
          rules={[
            {
              required: isOverReceive,
              message: t('inbound.validation.discrepancyNoteRequired'),
            },
          ]}
          extra={
            isOverReceive
              ? t('inbound.hints.discrepancyNoteRequiredHint')
              : t('inbound.hints.discrepancyNoteOptionalHint')
          }
        >
          <Input.TextArea
            rows={3}
            placeholder={t('inbound.placeholders.discrepancyNote')}
            maxLength={2000}
            showCount
          />
        </Form.Item>

        <Form.Item name="lpnNumber" label={t('inbound.fields.lpnNumber')}>
          <Input placeholder={t('inbound.placeholders.lpnNumber')} />
        </Form.Item>
        <Form.Item
          name="stagingLocationId"
          label={t('inbound.fields.stagingLocation')}
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={stagingLocations.map(loc => ({
              value: loc.id,
              label: `${loc.code} - ${loc.name}`,
            }))}
          />
        </Form.Item>
        <Form.Item name="batchNumber" label={t('inbound.fields.batchNumber')}>
          <Input />
        </Form.Item>
        <Form.Item name="expiryDate" label={t('inbound.fields.expiryDate')}>
          <DatePicker className="w-full" format="YYYY-MM-DD" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
