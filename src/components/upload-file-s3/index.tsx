import {
  DeleteOutlined,
  DownloadOutlined,
  FileOutlined,
  LoadingOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, message, Upload, Space, Tooltip } from 'antd';
import type { UploadFile, UploadProps } from 'antd/es/upload';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { uploadFileApi } from '~/api/upload-file';

interface S3FileUploadProps {
  value?: string | string[]; // S3 key hoặc URL của file đã upload
  onChange?: (value: string | string[] | undefined) => void; // Callback return S3 KEY
  maxCount?: number; // Số lượng file tối đa, mặc định là 1
  accept?: string; // Loại file chấp nhận, ví dụ: "image/*", ".pdf", "*"
  maxSize?: number; // Kích thước file tối đa (MB), mặc định là 50MB
  disabled?: boolean;
  listType?: 'text' | 'picture' | 'picture-card'; // Kiểu hiển thị list
  buttonText?: string; // Text cho button upload
}

export const S3FileUpload = ({
  value,
  onChange,
  maxCount = 1,
  accept = '*',
  maxSize = 50,
  disabled = false,
  listType = 'text',
  buttonText,
}: S3FileUploadProps) => {
  const { t: $t } = useTranslation();
  const defaultButtonText = buttonText || $t('common.upload.buttonText');
  const [fileList, setFileList] = useState<UploadFile[]>(() => {
    // Khởi tạo fileList từ value
    if (!value) return [];

    const urls = Array.isArray(value) ? value : [value];
    return urls.map((url, index) => ({
      uid: `${index}`,
      name: url.split('/').pop() || `file-${index}`,
      status: 'done' as const,
      url,
    }));
  });

  const [uploading, setUploading] = useState(false);

  // Custom upload handler
  const handleUpload: UploadProps['customRequest'] = async options => {
    const { file, onSuccess, onError } = options;

    try {
      setUploading(true);

      // Gọi API upload lên S3
      const response = await uploadFileApi.uploadSingleS3(file as File);

      // Lấy key và URL từ response
      const fileKey = response.key || response.Key;
      const fileUrl = response.Location || fileKey;

      const uploadedFile: UploadFile = {
        uid: (file as any).uid,
        name: (file as any).name || fileKey,
        status: 'done',
        url: fileUrl, // URL để hiển thị và download
        response: { key: fileKey }, // Lưu key trong response
      };

      let newFileList: UploadFile[];
      if (maxCount === 1) {
        // Nếu chỉ cho phép 1 file, thay thế file cũ
        newFileList = [uploadedFile];
      } else {
        // Nếu cho phép nhiều file, thêm vào list
        newFileList = [...fileList, uploadedFile];
      }

      setFileList(newFileList);

      // Trigger onChange với KEY thay vì URL
      const keys = newFileList.map(f => f.response?.key || f.url).filter(Boolean) as string[];
      onChange?.(maxCount === 1 ? keys[0] : keys);

      message.success($t('common.upload.uploadSuccessWithName', { fileName: (file as any).name }));
      onSuccess?.(response);
    } catch (error) {
      console.error('Upload error:', error);
      message.error($t('common.upload.uploadErrorWithName', { fileName: (file as any).name }));
      onError?.(error as Error);
    } finally {
      setUploading(false);
    }
  };

  // Validate file trước khi upload
  const beforeUpload: UploadProps['beforeUpload'] = file => {
    // Kiểm tra kích thước file
    const isLessThanMaxSize = file.size / 1024 / 1024 < maxSize;
    if (!isLessThanMaxSize) {
      message.error($t('common.upload.fileSizeError', { maxSize }));
      return Upload.LIST_IGNORE;
    }

    // Kiểm tra số lượng file
    if (maxCount && fileList.length >= maxCount) {
      message.error($t('common.upload.maxFileCountError', { maxCount }));
      return Upload.LIST_IGNORE;
    }

    return true;
  };

  // Xử lý xóa file
  const handleRemove: UploadProps['onRemove'] = file => {
    const newFileList = fileList.filter(item => item.uid !== file.uid);
    setFileList(newFileList);

    // Trigger onChange với KEY thay vì URL
    const keys = newFileList.map(f => f.response?.key || f.url).filter(Boolean) as string[];
    onChange?.(keys.length === 0 ? undefined : maxCount === 1 ? keys[0] : keys);
  };

  // Xử lý download file
  const handleDownload: UploadProps['onDownload'] = file => {
    if (file.url) {
      window.open(file.url, '_blank');
    }
  };

  // Custom item render để hiển thị file name như link có thể click
  const itemRender: UploadProps['itemRender'] = (originNode, file, fileList, actions) => {
    const { download, remove } = actions;

    return (
      <div className="ant-upload-list-item ant-upload-list-item-done" style={{ marginTop: 8 }}>
        <div className="ant-upload-list-item-info">
          <span className="ant-upload-span">
            <FileOutlined style={{ marginRight: 8 }} />
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ant-upload-list-item-name"
              style={{ color: '#1890ff', cursor: 'pointer' }}
              onClick={e => {
                e.preventDefault();
                if (file.url) {
                  window.open(file.url, '_blank');
                }
              }}
            >
              {file.name}
            </a>
          </span>
        </div>
        <Space className="ant-upload-list-item-actions">
          {!disabled && (
            <>
              <Tooltip title={$t('common.upload.viewFile')}>
                <Button size="small" type="text" icon={<DownloadOutlined />} onClick={() => download()} />
              </Tooltip>
              <Tooltip title={$t('common.delete')}>
                <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => remove()} />
              </Tooltip>
            </>
          )}
        </Space>
      </div>
    );
  };

  // Render upload button dựa vào listType
  const renderUploadButton = () => {
    if (listType === 'picture-card') {
      return (
        <div>
          {uploading ? <LoadingOutlined /> : <PlusOutlined />}
          <div style={{ marginTop: 8 }}>{defaultButtonText}</div>
        </div>
      );
    }

    return (
      <Button icon={uploading ? <LoadingOutlined /> : <UploadOutlined />} disabled={uploading || disabled}>
        {uploading ? $t('common.upload.uploadingText') : defaultButtonText}
      </Button>
    );
  };

  const showUploadButton = !disabled && (maxCount === 0 || fileList.length < maxCount);

  return (
    <Upload
      fileList={fileList}
      customRequest={handleUpload}
      beforeUpload={beforeUpload}
      onRemove={handleRemove}
      onDownload={handleDownload}
      itemRender={itemRender}
      listType={listType}
      accept={accept}
      disabled={disabled}
      maxCount={maxCount}
    >
      {showUploadButton && renderUploadButton()}
    </Upload>
  );
};

export default S3FileUpload;
