import {
  Alert,
  Card,
  Descriptions,
  Empty,
  Form,
  InputNumber,
  Modal,
  Radio,
  Select,
  Spin,
  Tag,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { locationApi } from '~/api/location';
import type { LocationType } from '~/api/location/types';
import { LocationTypeEnum } from '~/api/location/types';
import { outboundApi } from '~/api/outbound';
import { AllocationStatus, ShortPickAction } from '~/api/outbound/types';
import type {
  InventoryAllocationType,
  OutboundType,
  ShortPickActionType,
} from '~/api/outbound/types';

interface PickModalProps {
  open: boolean;
  outboundId: string;
  warehouseId?: string;
  onClose: () => void;
  onSuccess: (updated: OutboundType) => void;
}

interface FormValues {
  pickMode: 'FULL' | 'SHORT';
  stagingLocationId?: string;
  allocationId?: string;
  quantity?: number;
  onShort?: ShortPickActionType;
}

export const PickModal = ({ open, outboundId, warehouseId, onClose, onSuccess }: PickModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const [loadingAllocations, setLoadingAllocations] = useState(false);
  const [stagingLocations, setStagingLocations] = useState<LocationType[]>([]);
  const [allocations, setAllocations] = useState<InventoryAllocationType[]>([]);

  const pickMode = Form.useWatch('pickMode', form) ?? 'FULL';
  const selectedAllocationId = Form.useWatch('allocationId', form);
  const inputQuantity = Form.useWatch('quantity', form);

  // Load staging locations & pending allocations when modal opens
  useEffect(() => {
    if (open) {
      if (warehouseId) {
        locationApi
          .getOptions({
            warehouseId,
            locationType: LocationTypeEnum.STAGING,
          })
          .then(setStagingLocations)
          .catch(() => setStagingLocations([]));
      }

      setLoadingAllocations(true);
      outboundApi
        .allocations(outboundId)
        .then(res => {
          setAllocations(Array.isArray(res) ? res : []);
        })
        .catch(err => {
          console.error('Failed to load allocations:', err);
          setAllocations([]);
        })
        .finally(() => setLoadingAllocations(false));
    }
  }, [open, outboundId, warehouseId]);

  // Only consider allocations that are still in ALLOCATED status (ready to pick)
  const pendingAllocations = useMemo(
    () => allocations.filter(a => a.status === AllocationStatus.ALLOCATED),
    [allocations],
  );

  const totalAllocatedQty = useMemo(
    () => pendingAllocations.reduce((sum, a) => sum + (a.quantity || 0), 0),
    [pendingAllocations],
  );

  const selectedAlloc = useMemo(
    () => pendingAllocations.find(a => a.id === selectedAllocationId),
    [pendingAllocations, selectedAllocationId],
  );

  // When selected allocation changes in short-pick mode, default the quantity to allocation's quantity
  useEffect(() => {
    if (selectedAlloc) {
      form.setFieldsValue({ quantity: selectedAlloc.quantity });
    }
  }, [selectedAlloc, form]);

  const shortfall = useMemo(() => {
    if (!selectedAlloc || inputQuantity == null) return 0;
    return Math.max(0, selectedAlloc.quantity - inputQuantity);
  }, [selectedAlloc, inputQuantity]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (values.pickMode === 'SHORT') {
        if (!values.allocationId) {
          message.error('Vui lòng chọn dòng phân bổ để lấy hàng');
          setLoading(false);
          return;
        }

        const res = await outboundApi.pick(outboundId, {
          stagingLocationId: values.stagingLocationId || undefined,
          allocationId: values.allocationId,
          quantity: values.quantity,
          onShort: values.onShort || ShortPickAction.REALLOCATE,
        });

        message.success(t('outbound.messages.pickSuccess'));
        onSuccess(res);
        onClose();
      } else {
        // Full pick - omit allocationId and quantity so backend picks all allocations
        const res = await outboundApi.pick(outboundId, {
          stagingLocationId: values.stagingLocationId || undefined,
          quantity: undefined,
          allocationId: undefined,
          onShort: ShortPickAction.REALLOCATE,
        });

        message.success(t('outbound.messages.pickSuccess'));
        onSuccess(res);
        onClose();
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      if (err?.message) {
        message.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={t('outbound.pickTitle')}
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={onClose}
      destroyOnClose
      width={680}
    >
      <Spin spinning={loadingAllocations}>
        <Form<FormValues>
          form={form}
          layout="vertical"
          initialValues={{
            pickMode: 'FULL',
            onShort: ShortPickAction.REALLOCATE,
          }}
        >
          {/* Pick mode selector */}
          <Form.Item
            name="pickMode"
            label={<span className="font-semibold">{t('outbound.fields.pickMode')}</span>}
          >
            <Radio.Group buttonStyle="solid" className="w-full grid grid-cols-2">
              <Radio.Button value="FULL" className="text-center font-medium">
                {t('outbound.fields.fullPick')}
              </Radio.Button>
              <Radio.Button value="SHORT" className="text-center font-medium">
                {t('outbound.fields.shortPick')}
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          {/* Staging location selection */}
          <Form.Item
            name="stagingLocationId"
            label={t('outbound.fields.stagingLocation')}
            tooltip="Để trống hệ thống sẽ tự động dùng vị trí STAGING mặc định của kho"
          >
            <Select
              allowClear
              placeholder={t('outbound.placeholders.stagingLocation')}
              options={stagingLocations.map(loc => ({
                value: loc.id,
                label: `${loc.code} - ${loc.name}`,
              }))}
            />
          </Form.Item>

          {/* FULL PICK MODE */}
          {pickMode === 'FULL' && (
            <div className="space-y-3">
              <Alert
                message="Chế độ nhặt toàn bộ đơn hàng (Full-Pick)"
                description={
                  pendingAllocations.length > 0 ? (
                    <div>
                      Hệ thống sẽ lấy đủ 100% số lượng của tất cả
{' '}
                      <strong>
{pendingAllocations.length}
{' '}
dòng phân bổ
                      </strong>
{' '}
(tổng cộng
{' '}
                      <strong className="text-blue-600">
{totalAllocatedQty}
{' '}
sản phẩm
                      </strong>
)
                      chuyển về khu vực tập kết (Staging).
                    </div>
                  ) : (
                    'Hiện không còn dòng phân bổ nào ở trạng thái chờ lấy hàng.'
                  )
                }
                type="info"
                showIcon
              />
            </div>
          )}

          {/* SHORT PICK MODE */}
          {pickMode === 'SHORT' && (
            <div className="space-y-4">
              <Alert
                message="Chế độ nhặt theo dòng / Nhặt thiếu (Short-Pick)"
                description="Chọn một vị trí/lô cụ thể để lấy hàng. Nếu số lượng thực tế tại kệ bị thiếu hụt, hãy nhập số lượng thực lấy và chọn cách xử lý phần thiếu."
                type="warning"
                showIcon
              />

              {pendingAllocations.length === 0 ? (
                <Empty description="Không có dòng phân bổ nào ở trạng thái chờ lấy hàng" />
              ) : (
                <>
                  <Form.Item
                    name="allocationId"
                    label={t('outbound.fields.selectAllocation')}
                    rules={[{ required: true, message: 'Vui lòng chọn dòng phân bổ' }]}
                  >
                    <Select
                      placeholder="Chọn dòng phân bổ (Vị trí / Sản phẩm / Lô)"
                      options={pendingAllocations.map(alloc => {
                        const product = alloc.inventory?.product || alloc.outboundItem?.product;
                        const sku = product?.sku || 'SKU';
                        const locCode = alloc.location?.code || 'N/A';
                        const batch = alloc.inventory?.batchNumber
                          ? ` (Lô: ${alloc.inventory.batchNumber})`
                          : '';
                        const label = `[Kệ ${locCode}] ${sku}${batch} - Phân bổ: ${alloc.quantity}`;
                        return {
                          value: alloc.id,
                          label,
                        };
                      })}
                    />
                  </Form.Item>

                  {selectedAlloc && (
                    <Card size="small" className="bg-gray-50 border-gray-200">
                      <Descriptions size="small" column={{ xs: 1, sm: 2 }}>
                        <Descriptions.Item label="Sản phẩm">
                          <span className="font-semibold text-gray-800">
                            {selectedAlloc.inventory?.product?.sku ||
                              selectedAlloc.outboundItem?.product?.sku}
{' '}
                            -
{' '}
                            {selectedAlloc.inventory?.product?.name ||
                              selectedAlloc.outboundItem?.product?.name}
                          </span>
                        </Descriptions.Item>
                        <Descriptions.Item label="Vị trí kệ">
                          <Tag color="cyan" className="font-semibold">
                            {selectedAlloc.location?.code || selectedAlloc.locationId}
                          </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Số lô / HSD">
                          {selectedAlloc.inventory?.batchNumber ?? 'Không có lô'}
                          {selectedAlloc.inventory?.expiryDate &&
                            ` (HSD: ${selectedAlloc.inventory.expiryDate})`}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('outbound.fields.allocatedQuantity')}>
                          <span className="text-blue-600 font-bold text-base">
                            {selectedAlloc.quantity}
                          </span>
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  )}

                  <Form.Item
                    name="quantity"
                    label={
                      <div className="flex items-center justify-between w-full">
                        <span>{t('outbound.fields.actualPickQty')}</span>
                        {selectedAlloc && (
                          <span className="text-xs text-gray-500 font-normal">
                            (Tối đa:
{' '}
{selectedAlloc.quantity}
)
                          </span>
                        )}
                      </div>
                    }
                    rules={[
                      { required: true, message: 'Vui lòng nhập số lượng thực lấy' },
                      {
                        validator: (_, value) => {
                          if (value != null && value < 1) {
                            return Promise.reject(new Error('Số lượng phải lớn hơn 0'));
                          }
                          if (selectedAlloc && value != null && value > selectedAlloc.quantity) {
                            return Promise.reject(
                              new Error(
                                `Số lượng không được vượt quá số đã phân bổ (${selectedAlloc.quantity})`,
                              ),
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className="w-full"
                      min={1}
                      max={selectedAlloc?.quantity}
                      placeholder="Nhập số lượng thực tế lấy được tại kệ"
                    />
                  </Form.Item>

                  {/* Warning if shortfall detected */}
                  {shortfall > 0 && (
                    <Alert
                      message={
                        <span>
                          Phát hiện lấy thiếu:
{' '}
                          <strong className="text-red-600 font-bold">{shortfall}</strong>
{' '}
sản phẩm so
                          với số lượng phân bổ (
{selectedAlloc?.quantity}
).
                        </span>
                      }
                      type="warning"
                      showIcon
                    />
                  )}

                  <Form.Item
                    name="onShort"
                    label={t('outbound.fields.onShortAction')}
                    tooltip="Áp dụng khi lấy thiếu số lượng so với dự kiến"
                  >
                    <Radio.Group className="flex flex-col gap-2">
                      <Radio value={ShortPickAction.REALLOCATE}>
                        <div>
                          <span className="font-medium">
                            {t('outbound.shortPickAction.REALLOCATE')}
                          </span>
                          <div className="text-xs text-gray-500">
                            Hệ thống sẽ tự động quét và phân bổ số lượng thiếu từ các vị trí kệ lưu kho
                            khác (nếu còn tồn).
                          </div>
                        </div>
                      </Radio>
                      <Radio value={ShortPickAction.BACKORDER}>
                        <div>
                          <span className="font-medium">
                            {t('outbound.shortPickAction.BACKORDER')}
                          </span>
                          <div className="text-xs text-gray-500">
                            Chấp nhận thiếu hàng và ghi nhận số lượng thiếu vào đơn nợ hàng
                            (Backorder).
                          </div>
                        </div>
                      </Radio>
                    </Radio.Group>
                  </Form.Item>
                </>
              )}
            </div>
          )}
        </Form>
      </Spin>
    </Modal>
  );
};
