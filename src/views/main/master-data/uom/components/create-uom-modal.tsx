import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { uomApi } from '~/api/uom';

interface CreateUomModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateUomModal = ({ open, onClose, onSuccess }: CreateUomModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  const handleCreate = async (values: { name: string; abbreviation: string }) => {
    setIsSubmitting(true);
    try {
      await uomApi.create({
        name: values.name.trim(),
        abbreviation: values.abbreviation.trim().toUpperCase(),
      });
      message.success(t('masterData.uom.messages.createSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.uom.messages.createError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.uom.modals.createTitle')}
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
              name="abbreviation"
              label={t('masterData.uom.fields.abbreviation')}
              rules={[
                { required: true, message: t('masterData.uom.validation.abbreviationRequired') },
                { max: 10, message: t('masterData.uom.validation.abbreviationMax') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim().toUpperCase() : value)}
            >
              <Input placeholder={t('masterData.uom.placeholders.abbreviation')} maxLength={10} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.uom.fields.name')}
              rules={[{ required: true, message: t('masterData.uom.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.uom.placeholders.name')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
