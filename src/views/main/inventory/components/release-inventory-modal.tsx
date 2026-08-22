import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import type { InventoryType } from '~/api/inventory/types';

interface ReleaseInventoryModalProps {
  open: boolean;
  item: InventoryType | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ReleaseInventoryModal = ({ open, item, onClose, onSuccess }: ReleaseInventoryModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
  }, [open, form, item?.id]);

  const handleSubmit = async (values: { notes?: string }) => {
    if (!item) return;
    setIsSubmitting(true);
    try {
      await inventoryApi.release({
        inventoryId: item.id,
        notes: values.notes?.trim() || undefined,
      });
      message.success(t('inventory.messages.releaseSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('inventory.messages.releaseError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('inventory.modals.releaseTitle')}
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
            <Form.Item name="notes" label={t('inventory.fields.notes')}>
              <Input.TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
