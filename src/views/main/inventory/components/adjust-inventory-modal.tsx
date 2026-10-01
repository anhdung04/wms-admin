import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, InputNumber, Row, Space, Typography, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import type { InventoryType } from '~/api/inventory/types';

interface AdjustInventoryModalProps {
  open: boolean;
  item: InventoryType | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AdjustInventoryModal = ({ open, item, onClose, onSuccess }: AdjustInventoryModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
  }, [open, form, item?.id]);

  const handleSubmit = async (values: { delta: number; notes?: string }) => {
    if (!item) return;
    if (!values.delta || values.delta === 0) {
      message.warning(t('inventory.messages.deltaRequired'));
      return;
    }
    setIsSubmitting(true);
    try {
      await inventoryApi.adjust({
        inventoryId: item.id,
        delta: values.delta,
        notes: values.notes?.trim() || undefined,
      });
      message.success(t('inventory.messages.adjustSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('inventory.messages.adjustError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('inventory.modals.adjustTitle')}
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
      {item && (
        <Typography.Paragraph type="secondary">
          {t('inventory.hints.currentQuantity', { quantity: item.quantity })}
        </Typography.Paragraph>
      )}
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="delta"
              label={t('inventory.fields.delta')}
              extra={t('inventory.hints.deltaNegative')}
              rules={[{ required: true, message: t('inventory.messages.deltaRequired') }]}
            >
              <InputNumber style={{ width: '100%' }} precision={0} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="notes" label={t('inventory.fields.notes')}>
              <Input.TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
