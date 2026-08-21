import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';

interface UpdateWarehouseModalProps {
  open: boolean;
  item: WarehouseType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateWarehouseModal = ({ open, item, onClose, onSuccess }: UpdateWarehouseModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && item) {
      form.setFieldsValue({
        code: item.code,
        name: item.name,
        locationAddress: item.locationAddress ?? '',
      });
    }
  }, [open, item, form]);

  const handleUpdate = async (values: {
    code: string;
    name: string;
    locationAddress?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await warehouseApi.update({
        id: item.id,
        code: values.code.trim(),
        name: values.name.trim(),
        locationAddress: values.locationAddress?.trim() || undefined,
      });
      message.success(t('masterData.warehouse.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.warehouse.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.warehouse.modals.updateTitle')}
      width={520}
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
      <Form form={form} layout="vertical" onFinish={handleUpdate}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="code"
              label={t('masterData.warehouse.fields.code')}
              rules={[
                { required: true, message: t('masterData.warehouse.validation.codeRequired') },
                {
                  pattern: /^\w+$/,
                  message: t('masterData.warehouse.validation.codePattern'),
                },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.warehouse.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.warehouse.fields.name')}
              rules={[{ required: true, message: t('masterData.warehouse.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.warehouse.placeholders.name')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="locationAddress" label={t('masterData.warehouse.fields.locationAddress')}>
              <Input.TextArea rows={3} placeholder={t('masterData.warehouse.placeholders.locationAddress')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
