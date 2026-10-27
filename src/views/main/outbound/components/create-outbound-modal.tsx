import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Table,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { customerApi } from '~/api/customer';
import type { CustomerType } from '~/api/customer/types';
import { outboundApi } from '~/api/outbound';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import { productPackagingApi } from '~/api/product-packaging';
import { CatalogStatus } from '~/api/uom/types';
import { uomApi } from '~/api/uom';
import type { UomType } from '~/api/uom/types';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';

interface CreateOutboundModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ItemRow {
  productId: string;
  uomId: string;
  requestedQuantity: number;
}

interface FormValues {
  referenceNumber?: string;
  warehouseId: string;
  customerId?: string;
  requestedShipDate?: dayjs.Dayjs;
  note?: string;
  items: ItemRow[];
}

interface SelectOption {
  value: string;
  label: string;
}

export const CreateOutboundModal = ({
  open,
  onClose,
  onSuccess,
}: CreateOutboundModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [customers, setCustomers] = useState<CustomerType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [uoms, setUoms] = useState<UomType[]>([]);
  const [uomOptionsByProduct, setUomOptionsByProduct] = useState<Record<string, SelectOption[]>>({});

  const uomOptionsCacheRef = useRef<Record<string, SelectOption[]>>({});

  const productById = useMemo(() => {
    const map = new Map<string, ProductType>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const uomById = useMemo(() => {
    const map = new Map<string, UomType>();
    for (const u of uoms) map.set(u.id, u);
    return map;
  }, [uoms]);

  useEffect(() => {
    if (!open) {
      form.resetFields();
      uomOptionsCacheRef.current = {};
      setUomOptionsByProduct({});
      return;
    }

    setLoadingOptions(true);
    Promise.all([
      warehouseApi.getOptions(),
      customerApi.getOptions(),
      productApi.getOptions(),
      uomApi.getOptions(),
    ])
      .then(([whList, custList, prodList, uomList]) => {
        setWarehouses(whList);
        setCustomers(custList);
        setProducts(prodList);
        setUoms(uomList);
      })
      .finally(() => setLoadingOptions(false));
  }, [open, form]);

  const formatUomLabel = useCallback(
    (uomId: string, isBase?: boolean) => {
      const uom = uomById.get(uomId);
      if (!uom) return uomId;
      const name = uom.abbreviation || uom.name;
      return isBase ? `${name} (ĐVT cơ bản)` : name;
    },
    [uomById],
  );

  const loadUomOptionsForProduct = useCallback(
    async (productId: string) => {
      const cached = uomOptionsCacheRef.current[productId];
      if (cached) return cached;

      const product = productById.get(productId);
      if (!product) return [];

      const options: SelectOption[] = [];
      const seen = new Set<string>();

      if (product.baseUomId) {
        options.push({
          value: product.baseUomId,
          label: formatUomLabel(product.baseUomId, true),
        });
        seen.add(product.baseUomId);
      }

      try {
        const packagingRes = await productPackagingApi.list({
          productId,
          pageIndex: 1,
          pageSize: 100,
          status: CatalogStatus.ACTIVE,
        });

        for (const row of packagingRes.data ?? []) {
          const uomId = row.uomId;
          if (!uomId || seen.has(uomId)) continue;
          options.push({
            value: uomId,
            label: row.uom?.abbreviation || row.uom?.name || formatUomLabel(uomId),
          });
          seen.add(uomId);
        }
      } catch {
        // packaging optional
      }

      uomOptionsCacheRef.current[productId] = options;
      setUomOptionsByProduct(prev => ({ ...prev, [productId]: options }));
      return options;
    },
    [formatUomLabel, productById],
  );

  const handleProductChange = useCallback(
    async (productId: string | undefined, lineIndex: number) => {
      if (!productId) {
        const items = form.getFieldValue('items') || [];
        items[lineIndex] = { ...items[lineIndex], productId: '', uomId: '' };
        form.setFieldsValue({ items });
        return;
      }

      const product = productById.get(productId);
      const options = await loadUomOptionsForProduct(productId);
      const defaultUom = product?.baseUomId || options[0]?.value || '';

      const items = form.getFieldValue('items') || [];
      items[lineIndex] = {
        ...items[lineIndex],
        productId,
        uomId: defaultUom,
      };
      form.setFieldsValue({ items });
    },
    [form, loadUomOptionsForProduct, productById],
  );

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!values.items || values.items.length === 0) {
        message.warning(t('outbound.validation.itemsRequired'));
        return;
      }

      setSubmitting(true);
      await outboundApi.create({
        referenceNumber: values.referenceNumber?.trim() || undefined,
        warehouseId: values.warehouseId,
        customerId: values.customerId || undefined,
        requestedShipDate: values.requestedShipDate
          ? values.requestedShipDate.format('YYYY-MM-DD')
          : undefined,
        note: values.note?.trim() || undefined,
        items: values.items.map(item => ({
          productId: item.productId,
          uomId: item.uomId,
          requestedQuantity: Number(item.requestedQuantity),
        })),
      });

      message.success(t('outbound.messages.createSuccess'));
      onSuccess();
    } catch (error: unknown) {
      const err = error as { message?: string };
      if (err?.message) {
        message.error(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnsType<ItemRow & { key: number; remove: () => void }> = [
    {
      title: t('common.index'),
      width: 60,
      render: (_val, _rec, idx) => idx + 1,
    },
    {
      title: (
        <span>
          <span className="text-red-500 mr-1">*</span>
          {t('outbound.fields.product')}
        </span>
      ),
      key: 'productId',
      width: 280,
      render: (_val, record, idx) => (
        <Form.Item
          name={[idx, 'productId']}
          className="mb-0"
          rules={[{ required: true, message: t('outbound.validation.productRequired') }]}
        >
          <Select
            showSearch
            placeholder={t('outbound.placeholders.product')}
            optionFilterProp="label"
            loading={loadingOptions}
            onChange={val => void handleProductChange(val, idx)}
            options={products.map(p => ({
              value: p.id,
              label: `${p.sku} - ${p.name}`,
            }))}
          />
        </Form.Item>
      ),
    },
    {
      title: (
        <span>
          <span className="text-red-500 mr-1">*</span>
          {t('outbound.fields.uom')}
        </span>
      ),
      key: 'uomId',
      width: 180,
      render: (_val, record, idx) => {
        const currentProdId = form.getFieldValue(['items', idx, 'productId']);
        const opts = currentProdId ? uomOptionsByProduct[currentProdId] || [] : [];
        return (
          <Form.Item
            name={[idx, 'uomId']}
            className="mb-0"
            rules={[{ required: true, message: t('outbound.validation.uomRequired') }]}
          >
            <Select
              placeholder={t('outbound.placeholders.uom')}
              options={
                opts.length > 0
                  ? opts
                  : uoms.map(u => ({
                      value: u.id,
                      label: u.abbreviation || u.name,
                    }))
              }
            />
          </Form.Item>
        );
      },
    },
    {
      title: (
        <span>
          <span className="text-red-500 mr-1">*</span>
          {t('outbound.fields.requestedQuantity')}
        </span>
      ),
      key: 'requestedQuantity',
      width: 160,
      render: (_val, _record, idx) => (
        <Form.Item
          name={[idx, 'requestedQuantity']}
          className="mb-0"
          rules={[
            { required: true, message: t('outbound.validation.quantityRequired') },
            {
              type: 'number',
              min: 1,
              message: t('outbound.validation.quantityPositive'),
            },
          ]}
        >
          <InputNumber
            className="w-full"
            min={1}
            placeholder={t('outbound.placeholders.quantity')}
          />
        </Form.Item>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_val, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={record.remove}
        />
      ),
    },
  ];

  return (
    <Modal
      title={t('outbound.createTitle')}
      open={open}
      width={900}
      confirmLoading={submitting}
      onOk={handleSubmit}
      onCancel={onClose}
      destroyOnClose
    >
      <Form<FormValues>
        form={form}
        layout="vertical"
        initialValues={{
          items: [{ productId: '', uomId: '', requestedQuantity: 1 }],
        }}
        className="mt-4"
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="warehouseId"
              label={t('outbound.fields.warehouse')}
              rules={[{ required: true, message: t('outbound.validation.warehouseRequired') }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                placeholder={t('outbound.placeholders.warehouse')}
                loading={loadingOptions}
                options={warehouses.map(w => ({
                  value: w.id,
                  label: `${w.code} - ${w.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="customerId"
              label={t('outbound.fields.customer')}
            >
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder={t('outbound.placeholders.customer')}
                loading={loadingOptions}
                options={customers.map(c => ({
                  value: c.id,
                  label: `${c.code} - ${c.name}`,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="referenceNumber"
              label={t('outbound.fields.referenceNumber')}
              tooltip="Để trống hệ thống sẽ tự sinh số theo cấu hình đánh số chứng từ"
            >
              <Input placeholder={t('outbound.placeholders.referenceNumber')} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="requestedShipDate"
              label={t('outbound.fields.requestedShipDate')}
            >
              <DatePicker className="w-full" format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="note" label={t('outbound.fields.note')}>
          <Input.TextArea rows={2} placeholder={t('outbound.placeholders.note')} />
        </Form.Item>

        <div className="mb-2 font-medium flex items-center justify-between">
          <span>{t('outbound.fields.items')}</span>
        </div>

        <Form.List name="items">
          {(fields, { add, remove }) => {
            const tableData = fields.map(field => ({
              ...form.getFieldValue(['items', field.name]),
              key: field.key,
              remove: () => remove(field.name),
            }));

            return (
              <div>
                <Table
                  dataSource={tableData}
                  columns={columns}
                  pagination={false}
                  size="small"
                  bordered
                  className="mb-3"
                />
                <Button
                  type="dashed"
                  onClick={() => add({ productId: '', uomId: '', requestedQuantity: 1 })}
                  block
                  icon={<PlusOutlined />}
                >
                  {t('outbound.actions.addLine')}
                </Button>
              </div>
            );
          }}
        </Form.List>
      </Form>
    </Modal>
  );
};
