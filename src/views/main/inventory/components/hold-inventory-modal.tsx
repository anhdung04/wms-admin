import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import { InventoryStatus } from '~/api/inventory/types';
import type { InventoryType } from '~/api/inventory/types';

interface HoldInventoryModalProps {
  open: boolean;
  item: InventoryType | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const HoldInventoryModal = ({ open, item, onClose, onSuccess }: HoldInventoryModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({ targetStatus: InventoryStatus.QA_HOLD });
  }, [open, form, item?.id]);

  const handleSubmit = async (values: { targetStatus: string; reason?: string }) => {
    if (!item) return;
    setIsSubmitting(true);
    try {
      await inventoryApi.hold({
        inventoryId: item.id,
        targetStatus: values.targetStatus as typeof InventoryStatus.QA_HOLD | typeof InventoryStatus.DAMAGED,
        reason: values.reason?.trim() || undefined,
      });
      message.success(t('inventory.messages.holdSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('inventory.messages.holdError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('inventory.modals.holdTitle')}
      width={480}
      onClose={onClose}
      open={open}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="primary" icon={<SaveOutlined />} loading={isSubmitting} onClick={() => form.submit()}>
            {t('common.save')}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="targetStatus"
              label={t('inventory.fields.targetStatus')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <Select
                options={[
                  { value: InventoryStatus.QA_HOLD, label: t('inventory.status.QA_HOLD') },
                  { value: InventoryStatus.DAMAGED, label: t('inventory.status.DAMAGED') },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="reason" label={t('inventory.fields.reason')}>
              <Input.TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
