import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, InputNumber, Row, Select, Space, Typography, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import type { InventoryType } from '~/api/inventory/types';
import { locationApi } from '~/api/location';
import type { LocationType } from '~/api/location/types';

interface MoveInventoryModalProps {
  open: boolean;
  item: InventoryType | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const MoveInventoryModal = ({ open, item, onClose, onSuccess }: MoveInventoryModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locations, setLocations] = useState<LocationType[]>([]);

  useEffect(() => {
    if (!open || !item) return;
    form.resetFields();
    locationApi
      .getOptions({ warehouseId: item.warehouseId })
      .then(list => setLocations(list.filter(l => l.id !== item.locationId)))
      .catch(() => setLocations([]));
  }, [open, item, form]);

  const handleSubmit = async (values: { toLocationId: string; quantity: number; notes?: string }) => {
    if (!item) return;
    setIsSubmitting(true);
    try {
      await inventoryApi.move({
        inventoryId: item.id,
        toLocationId: values.toLocationId,
        quantity: values.quantity,
        notes: values.notes?.trim() || undefined,
      });
      message.success(t('inventory.messages.moveSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('inventory.messages.moveError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('inventory.modals.moveTitle')}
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
          {t('inventory.hints.moveMax', { quantity: item.quantity })}
        </Typography.Paragraph>
      )}
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="toLocationId"
              label={t('inventory.fields.toLocation')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={locations.map(l => ({ value: l.id, label: `${l.code} - ${l.name}` }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="quantity"
              label={t('inventory.fields.moveQuantity')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <InputNumber min={1} max={item?.quantity} precision={0} style={{ width: '100%' }} />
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
