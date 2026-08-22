import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supplierApi } from '~/api/supplier';
import type { SupplierType } from '~/api/supplier/types';

interface UpdateSupplierModalProps {
  open: boolean;
  item: SupplierType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateSupplierModal = ({ open, item, onClose, onSuccess }: UpdateSupplierModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      code: item.code,
      name: item.name,
      contactInfo: item.contactInfo ?? undefined,
    });
  }, [open, item, form]);

  const handleUpdate = async (values: { code: string; name: string; contactInfo?: string }) => {
    setIsSubmitting(true);
    try {
      await supplierApi.update({
        id: item.id,
        code: values.code.trim(),
        name: values.name.trim(),
        contactInfo: values.contactInfo?.trim() || undefined,
      });
      message.success(t('masterData.supplier.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.supplier.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.supplier.modals.updateTitle')}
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
              label={t('masterData.supplier.fields.code')}
              rules={[
                { required: true, message: t('masterData.supplier.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.supplier.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.supplier.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.supplier.fields.name')}
              rules={[{ required: true, message: t('masterData.supplier.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.supplier.placeholders.name')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="contactInfo" label={t('masterData.supplier.fields.contactInfo')}>
              <Input.TextArea rows={3} placeholder={t('masterData.supplier.placeholders.contactInfo')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
