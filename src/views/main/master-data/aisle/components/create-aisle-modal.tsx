import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { aisleApi } from '~/api/aisle';
import type { ZoneType } from '~/api/zone/types';
import { zoneApi } from '~/api/zone';

interface CreateAisleModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultZoneId?: string;
}

export const CreateAisleModal = ({
  open,
  onClose,
  onSuccess,
  defaultZoneId,
}: CreateAisleModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [zones, setZones] = useState<ZoneType[]>([]);
  const [loadingZones, setLoadingZones] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (defaultZoneId) {
      form.setFieldsValue({ zoneId: defaultZoneId });
    }
    setLoadingZones(true);
    zoneApi
      .getOptions()
      .then(setZones)
      .finally(() => setLoadingZones(false));
  }, [open, form, defaultZoneId]);

  const handleCreate = async (values: { code: string; name: string; zoneId: string }) => {
    setIsSubmitting(true);
    try {
      await aisleApi.create({
        code: values.code.trim(),
        name: values.name.trim(),
        zoneId: values.zoneId,
      });
      message.success(t('masterData.aisle.messages.createSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.aisle.messages.createError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.aisle.modals.createTitle')}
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
              name="zoneId"
              label={t('masterData.aisle.fields.zone')}
              rules={[{ required: true, message: t('masterData.aisle.validation.zoneRequired') }]}
            >
              <Select
                loading={loadingZones}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.aisle.placeholders.zone')}
                options={zones.map(zone => ({
                  value: zone.id,
                  label: `${zone.code} - ${zone.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="code"
              label={t('masterData.aisle.fields.code')}
              rules={[
                { required: true, message: t('masterData.aisle.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.aisle.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.aisle.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.aisle.fields.name')}
              rules={[{ required: true, message: t('masterData.aisle.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.aisle.placeholders.name')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
