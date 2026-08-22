import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LevelType } from '~/api/level/types';
import { levelApi } from '~/api/level';
import { locationApi } from '~/api/location';
import type { LocationType, LocationTypeEnumType } from '~/api/location/types';
import { LocationTypeEnum } from '~/api/location/types';

interface UpdateLocationModalProps {
  open: boolean;
  item: LocationType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateLocationModal = ({ open, item, onClose, onSuccess }: UpdateLocationModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [levels, setLevels] = useState<LevelType[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      levelId: item.levelId,
      code: item.code,
      name: item.name,
      locationType: item.locationType,
    });
    setLoadingLevels(true);
    levelApi
      .getOptions()
      .then(setLevels)
      .finally(() => setLoadingLevels(false));
  }, [open, item, form]);

  const handleUpdate = async (values: {
    code: string;
    name: string;
    levelId: string;
    locationType?: LocationTypeEnumType;
  }) => {
    setIsSubmitting(true);
    try {
      await locationApi.update({
        id: item.id,
        code: values.code.trim(),
        name: values.name.trim(),
        levelId: values.levelId,
        locationType: values.locationType,
      });
      message.success(t('masterData.location.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.location.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.location.modals.updateTitle')}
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
              name="levelId"
              label={t('masterData.location.fields.level')}
              rules={[{ required: true, message: t('masterData.location.validation.levelRequired') }]}
            >
              <Select
                loading={loadingLevels}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.location.placeholders.level')}
                options={levels.map(level => ({
                  value: level.id,
                  label: `${level.code} - ${level.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="code"
              label={t('masterData.location.fields.code')}
              rules={[
                { required: true, message: t('masterData.location.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.location.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.location.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.location.fields.name')}
              rules={[{ required: true, message: t('masterData.location.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.location.placeholders.name')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="locationType" label={t('masterData.location.fields.locationType')}>
              <Select
                allowClear
                placeholder={t('masterData.location.placeholders.locationType')}
                options={Object.values(LocationTypeEnum).map(value => ({
                  value,
                  label: t(`masterData.location.locationType.${value}`),
                }))}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
