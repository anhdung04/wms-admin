import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { categoryApi } from '~/api/category';
import type { CategoryType } from '~/api/category/types';

interface CreateCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateCategoryModal = ({ open, onClose, onSuccess }: CreateCategoryModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parents, setParents] = useState<CategoryType[]>([]);
  const [loadingParents, setLoadingParents] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setLoadingParents(true);
    categoryApi
      .getOptions()
      .then(setParents)
      .finally(() => setLoadingParents(false));
  }, [open, form]);

  const handleCreate = async (values: { code: string; name: string; parentId?: string }) => {
    setIsSubmitting(true);
    try {
      await categoryApi.create({
        code: values.code.trim(),
        name: values.name.trim(),
        parentId: values.parentId || undefined,
      });
      message.success(t('masterData.category.messages.createSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.category.messages.createError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.category.modals.createTitle')}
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
              label={t('masterData.category.fields.code')}
              rules={[
                { required: true, message: t('masterData.category.validation.codeRequired') },
                { pattern: /^\w+$/, message: t('masterData.category.validation.codePattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.category.placeholders.code')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="name"
              label={t('masterData.category.fields.name')}
              rules={[{ required: true, message: t('masterData.category.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.category.placeholders.name')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="parentId" label={t('masterData.category.fields.parent')}>
              <Select
                allowClear
                loading={loadingParents}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.category.placeholders.parent')}
                options={parents.map(item => ({
                  value: item.id,
                  label: `${item.code} - ${item.name}`,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
