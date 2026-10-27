import { DatePicker, Form, Input, Modal, Select, message } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { cycleCountApi } from '~/api/cycle-count';
import type { CycleCountSessionType } from '~/api/cycle-count/types';
import { locationApi } from '~/api/location';
import type { LocationType } from '~/api/location/types';
import { productApi } from '~/api/product';
import type { ProductType } from '~/api/product/types';

interface AddCycleCountLineModalProps {
  open: boolean;
  session: CycleCountSessionType;
  onClose: () => void;
  onSuccess: (updated: CycleCountSessionType) => void;
}

interface FormValues {
  locationId: string;
  productId: string;
  batchNumber?: string;
  expiryDate?: dayjs.Dayjs;
}

export const AddCycleCountLineModal = ({
  open,
  session,
  onClose,
  onSuccess,
}: AddCycleCountLineModalProps) => {
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState<LocationType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);

  useEffect(() => {
    if (open && session.warehouseId) {
      locationApi
        .getOptions({ warehouseId: session.warehouseId })
        .then(setLocations)
        .catch(() => setLocations([]));

      productApi
        .getOptions()
        .then(setProducts)
        .catch(() => setProducts([]));
    }
  }, [open, session.warehouseId]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await cycleCountApi.addLine(session.id, {
        locationId: values.locationId,
        productId: values.productId,
        batchNumber: values.batchNumber?.trim() || undefined,
        expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : undefined,
      });
      message.success('Thêm vị trí kiểm kê thành công');
      form.resetFields();
      onSuccess(res);
      onClose();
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
      title="Thêm vị trí / sản phẩm cần kiểm kê"
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={() => {
        form.resetFields();
        onClose();
      }}
      destroyOnClose
      width={560}
    >
      <Form<FormValues> form={form} layout="vertical" className="mt-4">
        <Form.Item
          name="locationId"
          label="Vị trí kệ cần kiểm kê"
          rules={[{ required: true, message: 'Vui lòng chọn vị trí kệ' }]}
        >
          <Select
            showSearch
            placeholder="Chọn vị trí kệ (ví dụ: STR-A-01)"
            optionFilterProp="label"
            options={locations.map(loc => ({
              value: loc.id,
              label: `${loc.code} (${loc.locationType})`,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="productId"
          label="Sản phẩm kiểm kê"
          rules={[{ required: true, message: 'Vui lòng chọn sản phẩm' }]}
        >
          <Select
            showSearch
            placeholder="Chọn mã hoặc tên sản phẩm"
            optionFilterProp="label"
            options={products.map(p => ({
              value: p.id,
              label: `${p.sku} - ${p.name}`,
            }))}
          />
        </Form.Item>

        <Form.Item name="batchNumber" label="Số lô (Tùy chọn)">
          <Input placeholder="Nhập số lô nếu muốn kiểm tra theo lô cụ thể" maxLength={100} />
        </Form.Item>

        <Form.Item name="expiryDate" label="Hạn sử dụng (Tùy chọn)">
          <DatePicker className="w-full" format="YYYY-MM-DD" placeholder="Chọn ngày hết hạn" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
