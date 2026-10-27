import { Alert, Form, Input, Modal, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { carrierApi } from '~/api/carrier';
import type { CarrierType } from '~/api/carrier/types';
import { outboundApi } from '~/api/outbound';
import type { OutboundType } from '~/api/outbound/types';

interface ShipModalProps {
  open: boolean;
  outbound: OutboundType;
  onClose: () => void;
  onSuccess: (updated: OutboundType) => void;
}

interface FormValues {
  carrierId?: string;
  trackingNumber?: string;
}

export const ShipModal = ({ open, outbound, onClose, onSuccess }: ShipModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const [carriers, setCarriers] = useState<CarrierType[]>([]);

  useEffect(() => {
    if (open) {
      carrierApi
        .getOptions()
        .then(setCarriers)
        .catch(() => setCarriers([]));
    }
  }, [open]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await outboundApi.ship(outbound.id, {
        carrierId: values.carrierId || undefined,
        trackingNumber: values.trackingNumber?.trim() || undefined,
      });
      message.success(t('outbound.messages.shipSuccess'));
      onSuccess(res);
      onClose();
    } catch (error: unknown) {
      const err = error as { message?: string };
      if (err?.message) {
        message.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={t('outbound.shipTitle')}
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={onClose}
      destroyOnClose
    >
      <Alert
        message="Xác nhận xuất kho và giao cho đơn vị vận chuyển. Tồn kho của các sản phẩm sẽ chính thức được trừ khỏi hệ thống."
        type="warning"
        showIcon
        className="mb-4"
      />
      <Form<FormValues>
        form={form}
        layout="vertical"
      >
        <Form.Item
          name="carrierId"
          label={t('outbound.fields.carrier')}
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={t('outbound.placeholders.carrier')}
            options={carriers.map(c => ({
              value: c.id,
              label: `${c.code} - ${c.name}`,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="trackingNumber"
          label={t('outbound.fields.trackingNumber')}
        >
          <Input placeholder={t('outbound.placeholders.trackingNumber')} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
