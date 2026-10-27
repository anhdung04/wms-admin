import { Form, Input, Modal, Select, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cycleCountApi } from '~/api/cycle-count';
import type { CycleCountSessionType } from '~/api/cycle-count/types';
import type { WarehouseType } from '~/api/warehouse/types';

interface CreateCycleCountModalProps {
  open: boolean;
  warehouses: WarehouseType[];
  onClose: () => void;
  onSuccess: (session: CycleCountSessionType) => void;
}

interface FormValues {
  warehouseId: string;
  name: string;
  code?: string;
  notes?: string;
}

export const CreateCycleCountModal = ({
  open,
  warehouses,
  onClose,
  onSuccess,
}: CreateCycleCountModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await cycleCountApi.create({
        warehouseId: values.warehouseId,
        name: values.name.trim(),
        code: values.code?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      });
      message.success('Tạo đợt kiểm kê thành công');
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
      title="Tạo đợt kiểm kê mới (Cycle Count)"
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
          name="warehouseId"
          label="Kho hàng áp dụng"
          rules={[{ required: true, message: 'Vui lòng chọn kho hàng' }]}
        >
          <Select
            showSearch
            placeholder="Chọn kho kiểm kê"
            optionFilterProp="label"
            options={warehouses.map(w => ({
              value: w.id,
              label: `${w.code} - ${w.name}`,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="name"
          label="Tên đợt kiểm kê"
          rules={[{ required: true, message: 'Vui lòng nhập tên đợt kiểm kê' }]}
        >
          <Input placeholder="Ví dụ: Kiểm kê định kỳ Dãy A - Tháng 10" maxLength={255} />
        </Form.Item>

        <Form.Item
          name="code"
          label="Mã đợt kiểm kê (Tùy chọn)"
          tooltip="Để trống hệ thống sẽ tự động sinh mã theo quy tắc đánh số (ví dụ: CC-2026-0001)"
        >
          <Input placeholder="Tự động sinh nếu để trống" maxLength={50} />
        </Form.Item>

        <Form.Item name="notes" label="Ghi chú / Mục đích kiểm kê">
          <Input.TextArea
            rows={3}
            placeholder="Ví dụ: Kiểm kê đột xuất sau ca xuất hàng lớn để đối soát hao hụt"
            maxLength={2000}
            showCount
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
