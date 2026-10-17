import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Divider,
  message,
  Radio,
  Row,
  Space,
  Statistic,
  Tooltip,
} from 'antd';
import { useState } from 'react';
import { productApi } from '~/api/product';
import type { ImportPreviewResult } from '~/api/product/types';
import { PreviewTable } from './PreviewTable';

interface Props {
  file: File;
  previewResult: ImportPreviewResult;
  onReset: () => void;
  onSuccess: () => void;
}

export const PreviewStep = ({ file, previewResult, onReset, onSuccess }: Props) => {
  const [conflictStrategy, setConflictStrategy] = useState<'SKIP' | 'OVERWRITE'>('SKIP');
  const [importValidOnly, setImportValidOnly] = useState(true);
  const [confirming, setConfirming] = useState(false);

  const { summary, rows } = previewResult;
  const hasErrors = summary.errors > 0;
  const isEmpty = summary.total === 0;
  const noData = summary.willCreate === 0 && summary.willUpdate === 0;
  const isConfirmDisabled = confirming || isEmpty || noData || (!importValidOnly && hasErrors);

  const handleConfirm = async () => {
    try {
      setConfirming(true);
      const res = await productApi.confirmImport({
        file,
        conflictStrategy,
        importValidOnly,
      });

      message.success(
        `Nhập dữ liệu thành công! Đã tạo: ${res.imported} sản phẩm, Bỏ qua: ${res.skipped}, Lỗi: ${res.errors}`,
      );
      onSuccess();
    } catch (err: any) {
      console.error(err);
      const msg = err?.data?.message || err?.message || 'Có lỗi xảy ra khi lưu dữ liệu.';
      message.error(msg);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div>
      {/* Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 8, background: '#fafafa' }}>
            <Statistic title="Tổng số dòng" value={summary.total} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 8, background: '#f6ffed', borderColor: '#b7eb8f' }}>
            <Statistic
              title="Tạo mới (Hợp lệ)"
              value={summary.willCreate}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 8, background: '#fffbe6', borderColor: '#ffe58f' }}>
            <Statistic
              title="Cập nhật (SKU đã có)"
              value={summary.willUpdate}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card
            size="small"
            style={{
              borderRadius: 8,
              background: summary.errors > 0 ? '#fff1f0' : '#fafafa',
              borderColor: summary.errors > 0 ? '#ffa39e' : undefined,
            }}
          >
            <Statistic
              title="Dòng lỗi"
              value={summary.errors}
              valueStyle={{ color: summary.errors > 0 ? '#f5222d' : '#8c8c8c' }}
            />
          </Card>
        </Col>
      </Row>

      {isEmpty && (
        <Alert
          style={{ marginTop: 16 }}
          type="warning"
          showIcon
          message="File Excel không có dữ liệu để nhập."
        />
      )}

      {hasErrors && (
        <Alert
          style={{ marginTop: 16 }}
          type="error"
          showIcon
          message={`Phát hiện ${summary.errors} dòng dữ liệu lỗi. Các dòng này sẽ bị bỏ qua nếu bạn bật "Chỉ nhập các dòng hợp lệ".`}
        />
      )}

      <Divider style={{ margin: '16px 0' }} />

      {/* Preview Table */}
      <PreviewTable rows={rows} />

      <Divider style={{ margin: '16px 0' }} />

      {/* Import Options */}
      <div style={{ background: '#f5f7fa', padding: 16, borderRadius: 8 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <span style={{ fontWeight: 600, marginRight: 16 }}>
              Xử lý khi mã SKU đã tồn tại:
            </span>
            <Radio.Group
              value={conflictStrategy}
              onChange={e => setConflictStrategy(e.target.value)}
            >
              <Radio value="SKIP">Bỏ qua (Giữ nguyên dữ liệu cũ)</Radio>
              <Radio value="OVERWRITE">Ghi đè thông tin mới</Radio>
            </Radio.Group>
          </div>

          <div>
            <Checkbox
              checked={importValidOnly}
              onChange={e => setImportValidOnly(e.target.checked)}
            >
              Chỉ nhập các dòng hợp lệ (Bỏ qua các dòng bị lỗi để tiếp tục nhập)
            </Checkbox>
          </div>
        </Space>
      </div>

      <Divider style={{ margin: '16px 0' }} />

      {/* Footer Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <Button onClick={onReset} disabled={confirming}>
          Quay lại chọn file khác
        </Button>

        <Tooltip
          title={
            !importValidOnly && hasErrors
              ? 'Vui lòng sửa các dòng lỗi hoặc tích chọn "Chỉ nhập các dòng hợp lệ"'
              : noData || isEmpty
                ? 'Không có dữ liệu hợp lệ để nhập'
                : ''
          }
        >
          <Button
            type="primary"
            loading={confirming}
            disabled={isConfirmDisabled}
            onClick={handleConfirm}
          >
            Xác nhận nhập vào CSDL
          </Button>
        </Tooltip>
      </div>
    </div>
  );
};
