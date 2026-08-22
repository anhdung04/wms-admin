import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AisleType } from '~/api/aisle/types';
import { aisleApi } from '~/api/aisle';
import { rackApi } from '~/api/rack';
import type { RackType } from '~/api/rack/types';

interface UpdateRackModalProps {
  open: boolean;
  item: RackType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateRackModal = ({ open, item, onClose, onSuccess }: UpdateRackModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aisles, setAisles] = useState<AisleType[]>([]);
  const [loadingAisles, setLoadingAisles] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      aisleId: item.aisleId,
      code: item.code,
      name: item.name,
    });
    setLoadingAisles(true);
    aisleApi
      .getOptions()
      .then(setAisles)
      .finally(() => setLoadingAisles(false));
  }, [open, item, form]);

  const handleUpdate = async (values: { code: string; name: string; aisleId: string }) => {
    setIsSubmitting(true);
    try {
      await rackApi.update({
        id: item.id,
        code: values.code.trim(),
        name: values.name.trim(),
        aisleId: values.aisleId,
      });
      message.success(t('masterData.rack.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.rack.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.rack.modals.updateTitle')}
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
