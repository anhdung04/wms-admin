import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, InputNumber, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import { productPackagingApi } from '~/api/product-packaging';
import type { ProductPackagingType } from '~/api/product-packaging/types';
import { uomApi } from '~/api/uom';
import type { UomType } from '~/api/uom/types';

interface UpdateProductPackagingModalProps {
  open: boolean;
  item: ProductPackagingType;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateProductPackagingModal = ({ open, item, onClose, onSuccess }: UpdateProductPackagingModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [uoms, setUoms] = useState<UomType[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  useEffect(() => {
    if (!open || !item) return;
    form.setFieldsValue({
      productId: item.productId,
      uomId: item.uomId,
      unitsInBaseUom: item.unitsInBaseUom,
      barcode: item.barcode ?? undefined,
    });
    setLoadingOptions(true);
    Promise.all([productApi.getOptions(), uomApi.getOptions()])
      .then(([productList, uomList]) => {
        setProducts(productList);
        setUoms(uomList);
      })
      .finally(() => setLoadingOptions(false));
  }, [open, item, form]);

  const handleUpdate = async (values: {
    productId: string;
    uomId: string;
    unitsInBaseUom: number;
    barcode?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await productPackagingApi.update({
        id: item.id,
        productId: values.productId,
        uomId: values.uomId,
        unitsInBaseUom: values.unitsInBaseUom,
        barcode: values.barcode?.trim() || undefined,
      });
      message.success(t('masterData.productPackaging.messages.updateSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('masterData.productPackaging.messages.updateError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('masterData.productPackaging.modals.updateTitle')}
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
              name="productId"
              label={t('masterData.productPackaging.fields.product')}
              rules={[{ required: true, message: t('masterData.productPackaging.validation.productRequired') }]}
            >
              <Select
                loading={loadingOptions}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.productPackaging.placeholders.product')}
                options={products.map(product => ({
                  value: product.id,
                  label: `${product.sku} - ${product.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="uomId"
              label={t('masterData.productPackaging.fields.uom')}
              rules={[{ required: true, message: t('masterData.productPackaging.validation.uomRequired') }]}
            >
              <Select
                loading={loadingOptions}
                showSearch
                optionFilterProp="label"
                placeholder={t('masterData.productPackaging.placeholders.uom')}
                options={uoms.map(uom => ({
                  value: uom.id,
                  label: `${uom.abbreviation} - ${uom.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="unitsInBaseUom"
              label={t('masterData.productPackaging.fields.unitsInBaseUom')}
              rules={[
                { required: true, message: t('masterData.productPackaging.validation.unitsInBaseUomRequired') },
                { type: 'number', min: 1, message: t('masterData.productPackaging.validation.unitsInBaseUomMin') },
              ]}
            >
              <InputNumber
                min={1}
                precision={0}
                className="w-full"
                placeholder={t('masterData.productPackaging.placeholders.unitsInBaseUom')}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="barcode"
              label={t('masterData.productPackaging.fields.barcode')}
              rules={[{ max: 255, message: t('masterData.productPackaging.validation.barcodeMax') }]}
              normalize={value => (typeof value === 'string' ? value.trim() : value)}
            >
              <Input placeholder={t('masterData.productPackaging.placeholders.barcode')} maxLength={255} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
