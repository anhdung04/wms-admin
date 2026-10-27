import { Alert, Form, Input, Modal, Switch, Table, Typography, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OutboundType } from '~/api/outbound/types';
import { waveApi } from '~/api/wave';
import type { WaveType } from '~/api/wave/types';

interface CreateWaveModalProps {
  open: boolean;
  selectedOutbounds: OutboundType[];
  onClose: () => void;
  onSuccess: (wave: WaveType) => void;
}

interface FormValues {
  note?: string;
  releaseNow?: boolean;
}

export const CreateWaveModal = ({
  open,
  selectedOutbounds,
  onClose,
  onSuccess,
}: CreateWaveModalProps) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);

  const warehouse = selectedOutbounds[0]?.warehouse;
  const warehouseId = selectedOutbounds[0]?.warehouseId;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!warehouseId || selectedOutbounds.length === 0) {
        message.error('Vui lòng chọn ít nhất một phiếu xuất hợp lệ');
        return;
      }

      setLoading(true);
      // 1. Create wave
      const created = await waveApi.create({
        warehouseId,
        outboundIds: selectedOutbounds.map(o => o.id),
        note: values.note || undefined,
      });

      // 2. If releaseNow is checked, release immediately
      let finalWave = created;
      if (values.releaseNow) {
        finalWave = await waveApi.release(created.id);
        message.success(t('outbound.wave.messages.releaseSuccess'));
      } else {
        message.success(t('outbound.wave.messages.createSuccess'));
      }

      onSuccess(finalWave);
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
      title={t('outbound.wave.createTitle')}
      open={open}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={onClose}
      destroyOnClose
      width={680}
    >
      <Alert
        message="Gom nhiều đơn hàng đã phân bổ vào một đợt lấy hàng (Wave) để tối ưu hóa lộ trình di chuyển của nhân viên kho."
        type="info"
        showIcon
        className="mb-4"
      />

      <Form<FormValues>
        form={form}
        layout="vertical"
        initialValues={{
          releaseNow: true,
        }}
      >
        <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
          <div className="text-xs text-gray-500 uppercase font-semibold">Kho áp dụng</div>
          <div className="text-base font-semibold text-blue-600">
            {warehouse ? `${warehouse.code} - ${warehouse.name}` : warehouseId}
          </div>
        </div>

        <div className="mb-4">
          <Typography.Text strong className="block mb-2">
            Danh sách đơn xuất được gom vào Wave (
{selectedOutbounds.length}
):
          </Typography.Text>
          <Table<OutboundType>
            rowKey="id"
            dataSource={selectedOutbounds}
            pagination={false}
            size="small"
            bordered
            columns={[
              {
                title: '#',
                key: 'idx',
                width: 50,
                align: 'center',
                render: (_v, _r, index) => index + 1,
              },
              {
                title: t('outbound.fields.referenceNumber'),
                dataIndex: 'referenceNumber',
                key: 'referenceNumber',
                render: ref => <span className="font-semibold text-blue-600">{ref}</span>,
              },
              {
                title: t('outbound.fields.customer'),
                key: 'customer',
                render: (_v, record) => record.customer?.name || record.customer?.code || '-',
              },
              {
                title: t('outbound.fields.items'),
                key: 'itemCount',
                width: 100,
                align: 'right',
                render: (_v, record) => `${record.items?.length || 0} SP`,
              },
            ]}
          />
        </div>

        <Form.Item name="note" label="Tên đợt / Ghi chú (Wave Name / Note)">
          <Input.TextArea rows={2} placeholder="Nhập tên đợt hoặc ghi chú (ví dụ: Wave Buổi Chiều - Tuyến HN)" />
        </Form.Item>

        <Form.Item
          name="releaseNow"
          label={t('outbound.wave.fields.releaseNow')}
          valuePropName="checked"
          tooltip="Tự động quét các vị trí kệ và sinh danh sách nhiệm vụ lấy hàng (Pick Tasks) ngay sau khi tạo"
        >
          <Switch checkedChildren="Có" unCheckedChildren="Không" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
