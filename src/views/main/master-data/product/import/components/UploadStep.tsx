import { DownloadOutlined, InboxOutlined } from '@ant-design/icons';
import { Alert, Button, message, Space, Spin, Typography, Upload } from 'antd';
import { useState } from 'react';
import { productApi } from '~/api/product';
import type { ImportPreviewResult } from '~/api/product/types';

interface Props {
  onPreviewReady: (file: File, result: ImportPreviewResult) => void;
}

const MAX_SIZE_MB = 5;

export const UploadStep = ({ onPreviewReady }: Props) => {
  const [downloading, setDownloading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleDownloadTemplate = async () => {
    try {
      setDownloading(true);
      const blob = await productApi.downloadImportTemplate();
      const url = URL.createObjectURL(blob as unknown as Blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      link.download = `product_import_template_${dateStr}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      message.success('Tải file mẫu Excel thành công');
    } catch (err) {
      console.error(err);
      message.error('Không thể tải file mẫu. Vui lòng thử lại sau.');
    } finally {
      setDownloading(false);
    }
  };

  const handleBeforeUpload = async (file: File) => {
    setApiError(null);
    const isXlsx =
      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.name.toLowerCase().endsWith('.xlsx');
    if (!isXlsx) {
      message.error('Chỉ chấp nhận file định dạng Excel (.xlsx)');
      return Upload.LIST_IGNORE;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      message.error(`Kích thước file không được vượt quá ${MAX_SIZE_MB}MB`);
      return Upload.LIST_IGNORE;
    }

    try {
      setUploading(true);
      const previewRes = await productApi.previewImport(file);
      message.success('Phân tích file Excel thành công');
      onPreviewReady(file, previewRes);
    } catch (err: any) {
      console.error(err);
      const msg = err?.data?.message || err?.message || 'Có lỗi xảy ra khi đọc file Excel.';
      setApiError(msg);
      message.error(msg);
    } finally {
      setUploading(false);
    }

    return false;
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Alert
          message="Quy trình Nhập danh sách Sản phẩm bằng Excel"
          description={
            <ol style={{ margin: 0, paddingLeft: 20 }}>
              <li>Tải file Excel mẫu chuẩn hệ thống về máy tính.</li>
              <li>Điền thông tin sản phẩm bắt đầu từ dòng 4 (không thay đổi cấu trúc tiêu đề).</li>
              <li>Kéo thả hoặc chọn file .xlsx vào khung bên dưới để hệ thống kiểm tra dữ liệu trước khi lưu.</li>
            </ol>
          }
          type="info"
          showIcon
        />

        <div>
          <Typography.Title level={5}>Bước 1: Tải file mẫu</Typography.Title>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            loading={downloading}
            onClick={handleDownloadTemplate}
          >
            Tải file mẫu Excel (.xlsx)
          </Button>
        </div>

        <div>
          <Typography.Title level={5}>Bước 2: Tải lên file cần nhập</Typography.Title>
          <Spin spinning={uploading} tip="Đang đọc và kiểm tra dữ liệu file...">
            <Upload.Dragger
              accept=".xlsx"
              beforeUpload={handleBeforeUpload}
              showUploadList={false}
              disabled={uploading}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined style={{ fontSize: 44, color: '#1890ff' }} />
              </p>
              <p className="ant-upload-text" style={{ fontSize: 16 }}>
                Nhấp hoặc kéo thả file Excel vào khu vực này
              </p>
              <p className="ant-upload-hint">
                Hỗ trợ định dạng .xlsx, dung lượng tối đa
{' '}
{MAX_SIZE_MB}
MB
              </p>
            </Upload.Dragger>
          </Spin>

          {apiError && (
            <Alert
              style={{ marginTop: 16 }}
              type="error"
              showIcon
              message={apiError}
              closable
              onClose={() => setApiError(null)}
            />
          )}
        </div>

        <Alert
          message="Lưu ý quan trọng:"
          description={
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                Các trường bắt buộc:
{' '}
<strong>Mã SKU</strong>
,
{' '}
<strong>Tên sản phẩm</strong>
,
{' '}
<strong>Đơn vị tính cơ sở (Ký hiệu)</strong>
.
              </li>
              <li>Mã danh mục và ĐVT phải khớp với danh sách tham chiếu có trong hệ thống.</li>
              <li>Nếu SKU đã tồn tại, bạn có thể chọn chiến lược Bỏ qua hoặc Ghi đè ở bước tiếp theo.</li>
            </ul>
          }
          type="warning"
          showIcon
        />
      </Space>
    </div>
  );
};
