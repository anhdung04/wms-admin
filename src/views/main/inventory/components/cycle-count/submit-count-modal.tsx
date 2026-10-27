import { Alert, Descriptions, Form, Input, InputNumber, Modal, message } from 'antd';
import { useMemo, useState } from 'react';
import { cycleCountApi } from '~/api/cycle-count';
import type { CycleCountDetailType, CycleCountSessionType } from '~/api/cycle-count/types';

interface SubmitCountModalProps {
  open: boolean;
  sessionId: string;
  detail: CycleCountDetailType | null;
  onClose: () => void;
  onSuccess: (updated: CycleCountSessionType) => void;
}

interface FormValues {
  countedQuantity: number;
  notes?: string;
}

export const SubmitCountModal = ({
  open,
  sessionId,
  detail,
  onClose,
  onSuccess,
}: SubmitCountModalProps) => {
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const countedQty = Form.useWatch('countedQuantity', form);

  const variance = useMemo(() => {
    if (detail == null || countedQty == null) return null;
    return countedQty - detail.systemQuantity;
  }, [detail, countedQty]);

  const handleSubmit = async () => {
    if (!detail) return;
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await cycleCountApi.submitLine(sessionId, {
        detailId: detail.id,
        countedQuantity: values.countedQuantity,
        notes: values.notes?.trim() || undefined,
      });
      message.success('Cập nhật số đếm thực tế thành công');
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
      title="Nhập kết quả kiểm kê thực tế"
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={() => {
        form.resetFields();
        onClose();
      }}
      destroyOnClose
      width={600}
    >
      {detail && (
        <div className="space-y-4 my-2">
          <Descriptions size="small" bordered column={2}>
            <Descriptions.Item label="Vị trí kệ">
              <span className="font-semibold text-blue-600">
                {detail.location?.code || detail.locationId}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="Sản phẩm">
              <span className="font-semibold">
                {detail.product ? `${detail.product.sku} - ${detail.product.name}` : detail.productId}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="Số lô / HSD">
              {detail.batchNumber || '—'}
{' '}
{detail.expiryDate ? `(HSD: ${detail.expiryDate})` : ''}
            </Descriptions.Item>
            <Descriptions.Item label="Tồn sổ sách (Snapshot)">
              <span className="font-bold text-base text-gray-700">
                {detail.systemQuantity}
              </span>
            </Descriptions.Item>
          </Descriptions>

          {variance != null && (
            <Alert
              showIcon
              type={variance === 0 ? 'success' : variance < 0 ? 'error' : 'warning'}
              message={
                variance === 0
                  ? 'Số đếm thực tế khớp 100% với tồn sổ sách hệ thống (Độ lệch: 0)'
                  : variance < 0
                  ? `Phát hiện thiếu hụt: ${Math.abs(variance)} sản phẩm so với sổ sách hệ thống`
                  : `Phát hiện dôi dư: +${variance} sản phẩm so với sổ sách hệ thống`
              }
            />
          )}

          <Form<FormValues>
            form={form}
            layout="vertical"
            initialValues={{
              countedQuantity: detail.countedQuantity || 0,
              notes: detail.notes || '',
            }}
          >
            <Form.Item
              name="countedQuantity"
              label="Số lượng thực tế kiểm đếm được"
              rules={[{ required: true, message: 'Vui lòng nhập số lượng kiểm đếm' }]}
            >
              <InputNumber
                className="w-full"
                min={0}
                precision={0}
                placeholder="Nhập số lượng đếm thực tế tại kệ"
              />
            </Form.Item>

            <Form.Item
              name="notes"
              label="Ghi chú kiểm kê viên / Lý do chênh lệch"
            >
              <Input.TextArea
                rows={3}
                placeholder="Ví dụ: Thiếu 2 hộp do rách bao bì, hoặc phát hiện thừa để lẫn lô"
                maxLength={2000}
                showCount
              />
            </Form.Item>
          </Form>
        </div>
      )}
    </Modal>
  );
};
