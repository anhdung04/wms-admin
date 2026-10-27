import { Checkbox, Form, Modal, Radio, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { outboundApi } from '~/api/outbound';
import { AllocationLogic } from '~/api/outbound/types';
import type { AllocationLogicType, OutboundType } from '~/api/outbound/types';

interface AllocateModalProps {
  open: boolean;
  outboundId: string;
  onClose: () => void;
  onSuccess: (updated: OutboundType) => void;
}

interface FormValues {
  strategy: AllocationLogicType;
  allowPartial: boolean;
}

export const AllocateModal = ({ open, outboundId, onClose, onSuccess }: AllocateModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await outboundApi.allocate(outboundId, {
        strategy: values.strategy,
        allowPartial: values.allowPartial,
      });
      message.success(t('outbound.messages.allocateSuccess'));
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
      title={t('outbound.allocateTitle')}
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={onClose}
      destroyOnClose
    >
      <Form<FormValues>
        form={form}
        layout="vertical"
        initialValues={{
          strategy: AllocationLogic.FIFO,
          allowPartial: false,
        }}
        className="mt-4"
      >
        <Form.Item
          name="strategy"
          label={t('outbound.fields.strategy')}
          rules={[{ required: true }]}
        >
          <Radio.Group className="flex flex-col gap-2">
            <Radio value={AllocationLogic.FIFO}>
              <span className="font-medium">{t('outbound.allocationLogic.FIFO')}</span>
            </Radio>
            <Radio value={AllocationLogic.FEFO}>
              <span className="font-medium">{t('outbound.allocationLogic.FEFO')}</span>
            </Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item name="allowPartial" valuePropName="checked">
          <Checkbox>{t('outbound.fields.allowPartial')}</Checkbox>
        </Form.Item>
      </Form>
    </Modal>
  );
};
