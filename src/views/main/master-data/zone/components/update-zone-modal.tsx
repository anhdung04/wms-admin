import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { WarehouseType } from '~/api/warehouse/types';
import { warehouseApi } from '~/api/warehouse';
import { zoneApi } from '~/api/zone';
import type { ZoneType } from '~/api/zone/types';

interface UpdateZoneModalProps {
  open: boolean;
  item: ZoneType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateZoneModal = ({ open, item, onClose, onSuccess }: UpdateZoneModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      warehouseId: item.warehouseId,
      code: item.code,
      name: item.name,
      description: item.description ?? '',
    });
    setLoadingWarehouses(true);
    warehouseApi
      .getOptions()
      .then(setWarehouses)
      .finally(() => setLoadingWarehouses(false));
  }, [open, item, form]);

  const handleUpdate = async (values: {
    code: string;
    name: string;
    warehouseId: string;
    description?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await zoneApi.update({
        id: item.id,
        code: values.code.trim(),
        name: values.name.trim(),
        warehouseId: values.warehouseId,
        description: values.description?.trim() || undefined,
      });
      message.success(t('masterData.zone.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.zone.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.zone.modals.updateTitle')}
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
              name="warehouseId"
              label={t('masterData.zone.fields.warehouse')}
              rules={[{ required: true, message: t('masterData.zone.validation.warehouseRequired') }]}
            >
              <Select
                loading={loadingWarehouses}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.zone.placeholders.warehouse')}
                options={warehouses.map(wh => ({
                  value: wh.id,
                  label: `${wh.code} - ${wh.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="code"
              label={t('masterData.zone.fields.code')}
              rules={[
                { required: true, message: t('masterData.zone.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.zone.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.zone.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.zone.fields.name')}
              rules={[{ required: true, message: t('masterData.zone.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.zone.placeholders.name')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="description" label={t('masterData.zone.fields.description')}>
              <Input.TextArea rows={3} placeholder={t('masterData.zone.placeholders.description')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
