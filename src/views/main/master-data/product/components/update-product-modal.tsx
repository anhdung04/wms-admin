import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Select, Space, Switch, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CategoryType } from '~/api/category/types';
import { categoryApi } from '~/api/category';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import type { UomType } from '~/api/uom/types';
import { uomApi } from '~/api/uom';

interface UpdateProductModalProps {
  open: boolean;
  item: ProductType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateProductModal = ({ open, item, onClose, onSuccess }: UpdateProductModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uoms, setUoms] = useState<UomType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      sku: item.sku,
      name: item.name,
      baseUomId: item.baseUomId,
      categoryId: item.categoryId ?? undefined,
      description: item.description ?? undefined,
      barcode: item.barcode ?? undefined,
      lotManagement: item.lotManagement,
      expiryManagement: item.expiryManagement,
      serialTracking: item.serialTracking,
      storageCondition: item.storageCondition ?? undefined,
    });
    setLoadingOptions(true);
    Promise.all([uomApi.getOptions(), categoryApi.getOptions()])
      .then(([uomList, categoryList]) => {
        setUoms(uomList);
        setCategories(categoryList);
      })
      .finally(() => setLoadingOptions(false));
  }, [open, item, form]);

  const handleUpdate = async (values: {
    sku: string;
    name: string;
    baseUomId: string;
    categoryId?: string;
    description?: string;
    barcode?: string;
    lotManagement?: boolean;
    expiryManagement?: boolean;
    serialTracking?: boolean;
    storageCondition?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await productApi.update({
        id: item.id,
        sku: values.sku.trim(),
        name: values.name.trim(),
        baseUomId: values.baseUomId,
        categoryId: values.categoryId || undefined,
        description: values.description?.trim() || undefined,
        barcode: values.barcode?.trim() || undefined,
        lotManagement: values.lotManagement,
        expiryManagement: values.expiryManagement,
        serialTracking: values.serialTracking,
        storageCondition: values.storageCondition?.trim() || undefined,
      });
      message.success(t('masterData.product.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.product.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.product.modals.updateTitle')}
      width={560}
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
          <Col span={12}>
            <Form.Item
              name="sku"
              label={t('masterData.product.fields.sku')}
              rules={[
                { required: true, message: t('masterData.product.validation.skuRequired') },
                { pattern: /^\w+$/, message: t('masterData.product.validation.skuPattern') },
              ]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.product.placeholders.sku')} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="name"
              label={t('masterData.product.fields.name')}
              rules={[{ required: true, message: t('masterData.product.validation.nameRequired') }]}
            >
              <Input placeholder={t('masterData.product.placeholders.name')} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="baseUomId"
              label={t('masterData.product.fields.baseUom')}
              rules={[{ required: true, message: t('masterData.product.validation.baseUomRequired') }]}
            >
              <Select
                loading={loadingOptions}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.product.placeholders.baseUom')}
                options={uoms.map(uom => ({
                  value: uom.id,
                  label: `${uom.abbreviation} - ${uom.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="categoryId" label={t('masterData.product.fields.category')}>
              <Select
                allowClear
                loading={loadingOptions}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.product.placeholders.category')}
                options={categories.map(cat => ({
                  value: cat.id,
                  label: `${cat.code} - ${cat.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="barcode" label={t('masterData.product.fields.barcode')}>
              <Input placeholder={t('masterData.product.placeholders.barcode')} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="storageCondition" label={t('masterData.product.fields.storageCondition')}>
              <Input placeholder={t('masterData.product.placeholders.storageCondition')} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="description" label={t('masterData.product.fields.description')}>
              <Input.TextArea rows={2} placeholder={t('masterData.product.placeholders.description')} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="lotManagement" label={t('masterData.product.fields.lotManagement')} valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="expiryManagement"
              label={t('masterData.product.fields.expiryManagement')}
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="serialTracking" label={t('masterData.product.fields.serialTracking')} valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
