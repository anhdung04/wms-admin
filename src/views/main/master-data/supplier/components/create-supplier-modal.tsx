import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supplierApi } from '~/api/supplier';

interface CreateSupplierModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateSupplierModal = ({ open, onClose, onSuccess }: CreateSupplierModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  const handleCreate = async (values: { code: string; name: string; contactInfo?: string }) => {
    setIsSubmitting(true);
    try {
      await supplierApi.create({
        code: values.code.trim(),
        name: values.name.trim(),
        contactInfo: values.contactInfo?.trim() || undefined,
      });
      message.success(t('masterData.supplier.messages.createSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.supplier.messages.createError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.supplier.modals.createTitle')}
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
      <Form form={form} layout="vertical" onFinish={handleCreate}>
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
