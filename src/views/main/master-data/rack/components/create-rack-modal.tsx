import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AisleType } from '~/api/aisle/types';
import { aisleApi } from '~/api/aisle';
import { rackApi } from '~/api/rack';

interface CreateRackModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultAisleId?: string;
}

export const CreateRackModal = ({
  open,
  onClose,
  onSuccess,
  defaultAisleId,
}: CreateRackModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aisles, setAisles] = useState<AisleType[]>([]);
  const [loadingAisles, setLoadingAisles] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (defaultAisleId) {
      form.setFieldsValue({ aisleId: defaultAisleId });
    }
    setLoadingAisles(true);
    aisleApi
      .getOptions()
      .then(setAisles)
      .finally(() => setLoadingAisles(false));
  }, [open, form, defaultAisleId]);

  const handleCreate = async (values: { code: string; name: string; aisleId: string }) => {
    setIsSubmitting(true);
    try {
      await rackApi.create({
        code: values.code.trim(),
        name: values.name.trim(),
        aisleId: values.aisleId,
      });
      message.success(t('masterData.rack.messages.createSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.rack.messages.createError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.rack.modals.createTitle')}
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
              name="aisleId"
              label={t('masterData.rack.fields.aisle')}
              rules={[{ required: true, message: t('masterData.rack.validation.aisleRequired') }]}
            >
              <Select
                loading={loadingAisles}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.rack.placeholders.aisle')}
                options={aisles.map(aisle => ({
                  value: aisle.id,
                  label: `${aisle.code} - ${aisle.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="code"
              label={t('masterData.rack.fields.code')}
              rules={[
                { required: true, message: t('masterData.rack.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.rack.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.rack.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.rack.fields.name')}
              rules={[{ required: true, message: t('masterData.rack.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.rack.placeholders.name')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
