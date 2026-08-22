import { SaveOutlined } from '@ant-design/icons';
import { Button, DatePicker, Form, Input, InputNumber, Modal, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import type { InboundItemType, InboundType } from '~/api/inbound/types';
import { locationApi } from '~/api/location';
import { LocationTypeEnum } from '~/api/location/types';
import type { LocationType } from '~/api/location/types';

interface ReceiveLineModalProps {
  open: boolean;
  inbound: InboundType | null;
  onClose: () => void;
  onSuccess?: (detail: InboundType) => void;
}

export const ReceiveLineModal = ({ open, inbound, onClose, onSuccess }: ReceiveLineModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stagingLocations, setStagingLocations] = useState<LocationType[]>([]);

  const pendingItems =
    inbound?.items?.filter(item => item.receivedQuantity < item.plannedQuantity) ?? [];

  useEffect(() => {
    if (!open || !inbound) return;
    form.resetFields();
    const pending = inbound.items?.filter(item => item.receivedQuantity < item.plannedQuantity) ?? [];
    if (pending.length === 1) {
      form.setFieldsValue({ inboundItemId: pending[0].id });
    }
    locationApi
      .getOptions({ warehouseId: inbound.warehouseId, locationType: LocationTypeEnum.STAGING })
      .then(setStagingLocations)
      .catch(() => setStagingLocations([]));
  }, [open, inbound, form]);

  const handleSubmit = async (values: {
    inboundItemId: string;
    quantity: number;
    lpnNumber?: string;
    stagingLocationId?: string;
    batchNumber?: string;
    expiryDate?: dayjs.Dayjs;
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
        expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : undefined,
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
          <Button type="primary" icon={<SaveOutlined />} loading={isSubmitting} onClick={() => form.submit()}>
            {t('inbound.actions.receive')}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="inboundItemId"
          label={t('inbound.fields.lineItem')}
          rules={[{ required: true, message: t('inbound.validation.lineRequired') }]}
        >
          <Select
            options={pendingItems.map((item: InboundItemType) => ({
              value: item.id,
              label: `${item.product?.sku ?? item.productId} (${item.receivedQuantity}/${item.plannedQuantity})`,
            }))}
          />
        </Form.Item>
        <Form.Item
          name="quantity"
          label={t('inbound.fields.receiveQuantity')}
          rules={[
            { required: true, message: t('inbound.validation.quantityRequired') },
            {
              validator: async (_, value) => {
                const itemId = form.getFieldValue('inboundItemId') as string | undefined;
                const item = pendingItems.find(row => row.id === itemId);
                if (!item || value == null) return;
                const remaining = item.plannedQuantity - item.receivedQuantity;
                if (value > remaining) {
                  throw new Error(t('inbound.validation.quantityExceedsRemaining', { max: remaining }));
                }
              },
            },
          ]}
        >
          <InputNumber min={1} className="w-full" />
        </Form.Item>
        <Form.Item name="lpnNumber" label={t('inbound.fields.lpnNumber')}>
          <Input placeholder={t('inbound.placeholders.lpnNumber')} />
        </Form.Item>
        <Form.Item name="stagingLocationId" label={t('inbound.fields.stagingLocation')}>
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
