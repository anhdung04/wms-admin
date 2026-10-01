import { SaveOutlined } from '@ant-design/icons';
import { Button, Col, DatePicker, Drawer, Form, Input, InputNumber, Row, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inventoryApi } from '~/api/inventory';
import { InventoryStatus } from '~/api/inventory/types';
import { locationApi } from '~/api/location';
import type { LocationType } from '~/api/location/types';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';

interface AddStockModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddStockModal = ({ open, onClose, onSuccess }: AddStockModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [locations, setLocations] = useState<LocationType[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const warehouseId = Form.useWatch('warehouseId', form);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setLocations([]);
    setLoadingOptions(true);
    Promise.all([productApi.getOptions(), warehouseApi.getOptions()])
      .then(([productList, warehouseList]) => {
        setProducts(productList);
        setWarehouses(warehouseList);
      })
      .finally(() => setLoadingOptions(false));
  }, [open, form]);

  useEffect(() => {
    if (!open || !warehouseId) {
      setLocations([]);
      form.setFieldValue('locationId', undefined);
      return;
    }
    locationApi.getOptions({ warehouseId }).then(setLocations).catch(() => setLocations([]));
  }, [open, warehouseId, form]);

  const handleSubmit = async (values: {
    warehouseId: string;
    productId: string;
    locationId: string;
    delta: number;
    inventoryStatus?: string;
    batchNumber?: string;
    expiryDate?: dayjs.Dayjs;
    notes?: string;
  }) => {
    if (!values.delta || values.delta <= 0) {
      message.warning(t('inventory.messages.deltaPositiveForNew'));
      return;
    }
    setIsSubmitting(true);
    try {
      await inventoryApi.adjust({
        productId: values.productId,
        locationId: values.locationId,
        delta: values.delta,
        inventoryStatus: (values.inventoryStatus as typeof InventoryStatus.GOOD) || InventoryStatus.GOOD,
        batchNumber: values.batchNumber?.trim() || undefined,
        expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : undefined,
        notes: values.notes?.trim() || undefined,
      });
      message.success(t('inventory.messages.adjustSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: any) {
      message.error(error?.message || t('inventory.messages.adjustError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('inventory.modals.addStockTitle')}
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
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ inventoryStatus: InventoryStatus.GOOD }}
      >
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="warehouseId"
              label={t('inventory.fields.warehouse')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                loading={loadingOptions}
                options={warehouses.map(w => ({ value: w.id, label: `${w.code} - ${w.name}` }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="productId"
              label={t('inventory.fields.product')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                loading={loadingOptions}
                options={products.map(p => ({ value: p.id, label: `${p.sku} - ${p.name}` }))}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="locationId"
              label={t('inventory.fields.location')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                disabled={!warehouseId}
                options={locations.map(l => ({ value: l.id, label: `${l.code} - ${l.name}` }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="delta"
              label={t('inventory.fields.quantity')}
              rules={[{ required: true, message: t('form.required') }]}
            >
              <InputNumber min={1} precision={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="inventoryStatus" label={t('inventory.fields.status')}>
              <Select
                options={Object.values(InventoryStatus).map(status => ({
                  value: status,
                  label: t(`inventory.status.${status}`),
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="batchNumber" label={t('inventory.fields.batchNumber')}>
              <Input maxLength={100} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="expiryDate" label={t('inventory.fields.expiryDate')}>
              <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="notes" label={t('inventory.fields.notes')}>
              <Input.TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
