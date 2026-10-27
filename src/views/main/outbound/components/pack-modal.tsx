import { Alert, Form, InputNumber, Modal, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { outboundApi } from '~/api/outbound';
import type { OutboundType } from '~/api/outbound/types';

interface PackModalProps {
  open: boolean;
  outbound: OutboundType;
  onClose: () => void;
  onSuccess: (updated: OutboundType) => void;
}

interface FormValues {
  packageCount?: number;
}

export const PackModal = ({ open, outbound, onClose, onSuccess }: PackModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await outboundApi.pack(outbound.id, {
        packageCount: values.packageCount || 1,
      });
      message.success(t('outbound.messages.packSuccess'));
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
      title={t('outbound.packTitle')}
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={onClose}
      destroyOnClose
    >
      <Alert
        message="Đóng gói các sản phẩm đã nhặt vào thùng hàng (Container) để chuẩn bị xuất kho."
        type="info"
        showIcon
        className="mb-4"
      />
      <Form<FormValues>
        form={form}
        layout="vertical"
        initialValues={{
          packageCount: 1,
        }}
      >
        <Form.Item
          name="packageCount"
          label={t('outbound.fields.packageCount')}
          rules={[{ required: true, message: 'Vui lòng nhập số kiện đóng gói' }]}
        >
          <InputNumber
            className="w-full"
            min={1}
            max={100}
            placeholder="Nhập số lượng kiện / thùng"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
