import { DeleteOutlined, DownloadOutlined, PlusOutlined, SaveOutlined, ShoppingCartOutlined, UploadOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Tooltip,
  Typography,
  Upload,
  message,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';
import { productPackagingApi } from '~/api/product-packaging';
import { supplierApi } from '~/api/supplier';
import type { SupplierType } from '~/api/supplier/types';
import { uomApi } from '~/api/uom';
import { CatalogStatus } from '~/api/uom/types';
import type { UomType } from '~/api/uom/types';
import { warehouseApi } from '~/api/warehouse';
import type { WarehouseType } from '~/api/warehouse/types';
import {
  downloadInboundLinesTemplate,
  parseInboundLinesCsv,
} from '../utils/inbound-import-lines';

const { Text } = Typography;

type SelectOption = { value: string; label: string };

interface CreateInboundModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateInboundModal = ({ open, onClose, onSuccess }: CreateInboundModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [uoms, setUoms] = useState<UomType[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [productDetails, setProductDetails] = useState<Record<number, ProductType>>({});
  const [lineUomOptions, setLineUomOptions] = useState<Record<number, SelectOption[]>>({});
  const uomOptionsCacheRef = useRef<Record<string, SelectOption[]>>({});

  const watchedItems = Form.useWatch('items', form);
  const itemsCount = watchedItems?.length ?? 0;

  const uomById = useMemo(() => new Map(uoms.map(uom => [uom.id, uom])), [uoms]);
  const productById = useMemo(() => new Map(products.map(product => [product.id, product])), [products]);
  const productBySku = useMemo(
    () => new Map(products.map(product => [product.sku.toLowerCase(), product])),
    [products],
  );

  const productSelectOptions = useMemo(
    () =>
      products.map(product => ({
        value: product.id,
        label: `${product.sku} - ${product.name}`,
      })),
    [products],
  );

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({ items: [{}] });
    setProductDetails({});
    setLineUomOptions({});
    uomOptionsCacheRef.current = {};
    setLoadingOptions(true);
    Promise.all([
      warehouseApi.getOptions(),
      supplierApi.getOptions(),
      productApi.getOptions(),
      uomApi.getOptions(),
    ])
      .then(([wh, sup, prod, uomList]) => {
        setWarehouses(wh);
        setSuppliers(sup);
        setProducts(prod);
        setUoms(uomList);
      })
      .finally(() => setLoadingOptions(false));
  }, [open, form]);

  const formatUomLabel = useCallback(
    (uomId: string, isBase?: boolean) => {
      const uom = uomById.get(uomId);
      if (!uom) return uomId;
      const name = uom.abbreviation || uom.name;
      return isBase ? `${name} (${t('inbound.labels.baseUom')})` : name;
    },
    [t, uomById],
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

      uomOptionsCacheRef.current[productId] = options;
      return options;
    },
    [formatUomLabel, productById],
  );

  const handleProductChange = useCallback(
    async (productId: string | undefined, lineIndex: number) => {
      if (!productId) {
        setProductDetails(prev => {
          const next = { ...prev };
          delete next[lineIndex];
          return next;
        });
        setLineUomOptions(prev => {
          const next = { ...prev };
          delete next[lineIndex];
          return next;
        });
        form.setFieldValue(['items', lineIndex, 'uomId'], undefined);
        form.setFieldValue(['items', lineIndex, 'batchNumber'], undefined);
        form.setFieldValue(['items', lineIndex, 'expiryDate'], undefined);
        return;
      }

      const product = productById.get(productId);
      if (!product) return;

      setProductDetails(prev => ({ ...prev, [lineIndex]: product }));
      form.setFieldValue(['items', lineIndex, 'uomId'], product.baseUomId);

      if (!product.lotManagement) {
        form.setFieldValue(['items', lineIndex, 'batchNumber'], undefined);
      }
      if (!product.expiryManagement) {
        form.setFieldValue(['items', lineIndex, 'expiryDate'], undefined);
      }

      const options = await loadUomOptionsForProduct(productId);
      setLineUomOptions(prev => ({ ...prev, [lineIndex]: options }));
    },
    [form, loadUomOptionsForProduct, productById],
  );

  const resolveUomId = useCallback(
    (product: ProductType, uomHint?: string) => {
      if (!uomHint?.trim()) return product.baseUomId;
      const normalized = uomHint.trim().toLowerCase();
      const match = uoms.find(
        uom =>
          uom.abbreviation?.toLowerCase() === normalized ||
          uom.name.toLowerCase() === normalized,
      );
      return match?.id ?? product.baseUomId;
    },
    [uoms],
  );

  const handleImportCsv = useCallback(
    async (file: File) => {
      const text = await file.text();
      const rows = parseInboundLinesCsv(text);
      if (!rows.length) {
        message.warning(t('inbound.import.empty'));
        return;
      }

      const imported: Array<Record<string, unknown>> = [];
      const skipped: string[] = [];

      for (const row of rows) {
        const product = productBySku.get(row.sku.toLowerCase());
        if (!product) {
          skipped.push(row.sku);
          continue;
        }
        imported.push({
          productId: product.id,
          uomId: resolveUomId(product, row.uom),
          plannedQuantity: row.quantity,
          batchNumber: row.batchNumber,
          expiryDate: row.expiryDate ? dayjs(row.expiryDate) : undefined,
        });
      }

      if (!imported.length) {
        message.error(t('inbound.import.noValidRows'));
        return;
      }

      const currentItems = (form.getFieldValue('items') as unknown[]) ?? [];
      const filteredCurrent = currentItems.filter(item => {
        const row = item as { productId?: string };
        return row?.productId;
      });
      const nextItems = filteredCurrent.length ? [...filteredCurrent, ...imported] : imported;
      form.setFieldsValue({ items: nextItems });

      await Promise.all(
        imported.map((_, offset) => {
          const lineIndex = (filteredCurrent.length || 0) + offset;
          const productId = imported[offset].productId as string;
          return handleProductChange(productId, lineIndex);
        }),
      );

      if (skipped.length) {
        message.warning(t('inbound.import.skippedSkus', { skus: skipped.join(', ') }));
      }
      message.success(t('inbound.import.success', { count: imported.length }));
    },
    [form, handleProductChange, productBySku, resolveUomId, t],
  );

  const handleRemoveLine = useCallback(
    (lineIndex: number, remove: (index: number) => void) => {
      remove(lineIndex);
      setProductDetails(prev => {
        const next = { ...prev };
        delete next[lineIndex];
        return next;
      });
      setLineUomOptions(prev => {
        const next = { ...prev };
        delete next[lineIndex];
        return next;
      });
    },
    [],
  );

  const handleCreate = async (values: {
    referenceNumber?: string;
    warehouseId: string;
    supplierId?: string;
    plannedArrivalDate?: dayjs.Dayjs;
    note?: string;
    items: Array<{
      productId: string;
      uomId: string;
      plannedQuantity: number;
      batchNumber?: string;
      expiryDate?: dayjs.Dayjs;
    }>;
  }) => {
    if (!values.items?.length) {
      message.error(t('inbound.validation.itemsRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      await inboundApi.create({
        referenceNumber: values.referenceNumber?.trim() || undefined,
        warehouseId: values.warehouseId,
        supplierId: values.supplierId || undefined,
        plannedArrivalDate: values.plannedArrivalDate
          ? values.plannedArrivalDate.format('YYYY-MM-DD')
          : undefined,
        note: values.note?.trim() || undefined,
        items: values.items.map(item => ({
          productId: item.productId,
          uomId: item.uomId,
          plannedQuantity: item.plannedQuantity,
          batchNumber: item.batchNumber?.trim() || undefined,
          expiryDate: item.expiryDate ? item.expiryDate.format('YYYY-MM-DD') : undefined,
        })),
      });
      message.success(t('inbound.messages.createSuccess'));
      onClose();
      onSuccess?.();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.createError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      title={t('inbound.createTitle')}
      width={1200}
      open={open}
      onClose={onClose}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isSubmitting}
            onClick={() => form.submit()}
          >
            {t('common.save')}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleCreate}>
        <Card size="small" title={t('inbound.fields.inboundInfo')} className="mb-4">
          <Row gutter={16}>
            <Col xs={24} sm={12} lg={8}>
              <Form.Item name="referenceNumber" label={t('inbound.fields.referenceNumber')}>
                <Input placeholder={t('inbound.placeholders.referenceNumber')} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Form.Item
                name="warehouseId"
                label={t('inbound.fields.warehouse')}
                rules={[{ required: true, message: t('inbound.validation.warehouseRequired') }]}
              >
                <Select
                  showSearch
                  optionFilterProp="label"
                  loading={loadingOptions}
                  options={warehouses.map(w => ({
                    value: w.id,
                    label: `${w.code} - ${w.name}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Form.Item name="supplierId" label={t('inbound.fields.supplier')}>
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  loading={loadingOptions}
                  options={suppliers.map(s => ({
                    value: s.id,
                    label: `${s.code} - ${s.name}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Form.Item name="plannedArrivalDate" label={t('inbound.fields.plannedArrivalDate')}>
                <DatePicker className="w-full" format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="note" label={t('inbound.fields.note')}>
                <Input.TextArea rows={2} maxLength={2000} />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card
          size="small"
          title={
            <Space>
              <ShoppingCartOutlined />
              <span>{t('inbound.fields.productList')}</span>
              {itemsCount > 0 && <Badge count={itemsCount} />}
            </Space>
          }
          extra={
            <Space wrap>
              <Button icon={<DownloadOutlined />} onClick={downloadInboundLinesTemplate}>
                {t('inbound.import.downloadTemplate')}
              </Button>
              <Upload
                accept=".csv,text/csv"
                showUploadList={false}
                beforeUpload={file => {
                  void handleImportCsv(file);
                  return false;
                }}
              >
                <Button icon={<UploadOutlined />}>{t('inbound.import.importCsv')}</Button>
              </Upload>
            </Space>
          }
        >
          <Form.List
            name="items"
            initialValue={[{}]}
            rules={[
              {
                validator: async (_, items) => {
                  if (!items?.length) {
                    return Promise.reject(new Error(t('inbound.validation.itemsRequired')));
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => {
                    const product = productDetails[name];
                    const uomOptions = lineUomOptions[name] ?? [];

                    return (
                      <Card
                        key={key}
                        size="small"
                        className="mb-4"
                        styles={{ body: { padding: 16 } }}
                      >
                        <Row gutter={[12, 12]} align="middle">
                          <Col xs={24} sm={12} lg={6}>
                            <Form.Item
                              {...restField}
                              name={[name, 'productId']}
                              label={<Text strong>{t('inbound.fields.product')}</Text>}
                              rules={[{ required: true, message: t('inbound.validation.productRequired') }]}
                            >
                              <Select
                                showSearch
                                allowClear
                                optionFilterProp="label"
                                loading={loadingOptions}
                                options={productSelectOptions}
                                placeholder={t('inbound.placeholders.product')}
                                onChange={value => {
                                  void handleProductChange(value, name);
                                }}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} sm={12} lg={4}>
                            <Form.Item
                              {...restField}
                              name={[name, 'uomId']}
                              label={<Text strong>{t('inbound.fields.uom')}</Text>}
                              rules={[{ required: true, message: t('inbound.validation.uomRequired') }]}
                            >
                              <Select
                                showSearch
                                optionFilterProp="label"
                                disabled={!product}
                                placeholder={
                                  product
                                    ? t('inbound.placeholders.selectUom')
                                    : t('inbound.placeholders.selectProductFirst')
                                }
                                options={uomOptions}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} sm={12} lg={4}>
                            <Form.Item
                              {...restField}
                              name={[name, 'plannedQuantity']}
                              label={<Text strong>{t('inbound.fields.plannedQuantity')}</Text>}
                              rules={[{ required: true, message: t('inbound.validation.quantityRequired') }]}
                            >
                              <InputNumber
                                min={1}
                                className="w-full"
                                placeholder={t('inbound.placeholders.quantity')}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} sm={12} lg={4}>
                            <Form.Item
                              {...restField}
                              name={[name, 'batchNumber']}
                              label={<Text strong>{t('inbound.fields.batchNumber')}</Text>}
                            >
                              <Input
                                disabled={!product?.lotManagement}
                                placeholder={t('inbound.placeholders.batchNumber')}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} sm={12} lg={4}>
                            <Form.Item
                              {...restField}
                              name={[name, 'expiryDate']}
                              label={<Text strong>{t('inbound.fields.expiryDate')}</Text>}
                            >
                              <DatePicker
                                className="w-full"
                                format="DD/MM/YYYY"
                                disabled={!product?.expiryManagement}
                                placeholder={t('inbound.placeholders.expiryDate')}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} sm={12} lg={2}>
                            <Form.Item label={<Text strong>{t('inbound.fields.action')}</Text>}>
                              <Tooltip title={t('common.delete')}>
                                <Button
                                  danger
                                  icon={<DeleteOutlined />}
                                  disabled={fields.length <= 1}
                                  onClick={() => handleRemoveLine(name, remove)}
                                  aria-label={t('common.delete')}
                                />
                              </Tooltip>
                            </Form.Item>
                          </Col>
                        </Row>
                      </Card>
                    );
                  })}

                  <Form.ErrorList errors={errors} />

                  <Button
                    type="dashed"
                    block
                    icon={<PlusOutlined />}
                    onClick={() => add()}
                  >
                    {t('inbound.actions.addLine')}
                  </Button>
                </>
              )}
          </Form.List>
        </Card>
      </Form>
    </Drawer>
  );
};
