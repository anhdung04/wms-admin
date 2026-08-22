import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { levelApi } from '~/api/level';
import type { LevelType } from '~/api/level/types';
import type { RackType } from '~/api/rack/types';
import { rackApi } from '~/api/rack';

interface UpdateLevelModalProps {
  open: boolean;
  item: LevelType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateLevelModal = ({ open, item, onClose, onSuccess }: UpdateLevelModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [racks, setRacks] = useState<RackType[]>([]);
  const [loadingRacks, setLoadingRacks] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      rackId: item.rackId,
      code: item.code,
      name: item.name,
    });
    setLoadingRacks(true);
    rackApi
      .getOptions()
      .then(setRacks)
      .finally(() => setLoadingRacks(false));
  }, [open, item, form]);

  const handleUpdate = async (values: { code: string; name: string; rackId: string }) => {
    setIsSubmitting(true);
    try {
      await levelApi.update({
        id: item.id,
        code: values.code.trim(),
        name: values.name.trim(),
        rackId: values.rackId,
      });
      message.success(t('masterData.level.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.level.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.level.modals.updateTitle')}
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
              name="rackId"
              label={t('masterData.level.fields.rack')}
              rules={[{ required: true, message: t('masterData.level.validation.rackRequired') }]}
            >
              <Select
                loading={loadingRacks}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.level.placeholders.rack')}
                options={racks.map(rack => ({
                  value: rack.id,
                  label: `${rack.code} - ${rack.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="code"
              label={t('masterData.level.fields.code')}
              rules={[
                { required: true, message: t('masterData.level.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.level.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.level.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.level.fields.name')}
              rules={[{ required: true, message: t('masterData.level.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.level.placeholders.name')} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
