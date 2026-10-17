import { Drawer, Steps } from 'antd';
import { useState } from 'react';
import type { ImportPreviewResult } from '~/api/product/types';
import { PreviewStep } from './components/PreviewStep';
import { UploadStep } from './components/UploadStep';

type Step = 'upload' | 'preview';

export interface ProductImportModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ProductImportModal = ({
  open,
  onClose,
  onSuccess,
}: ProductImportModalProps) => {
  const [step, setStep] = useState<Step>('upload');
  const [previewResult, setPreviewResult] = useState<ImportPreviewResult | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handlePreviewReady = (file: File, result: ImportPreviewResult) => {
    setUploadedFile(file);
    setPreviewResult(result);
    setStep('preview');
  };

  const handleReset = () => {
    setStep('upload');
    setPreviewResult(null);
    setUploadedFile(null);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <Drawer
      title="Nhập dữ liệu Sản phẩm từ Excel"
      width={step === 'preview' ? 1100 : 720}
      open={open}
      onClose={handleClose}
      destroyOnClose
    >
      <Steps
        current={step === 'upload' ? 0 : 1}
        size="small"
        style={{ marginBottom: 28 }}
        items={[
          { title: 'Tải lên file Excel' },
          { title: 'Kiểm tra & Xác nhận nhập' },
        ]}
      />

      {step === 'upload' && (
        <UploadStep onPreviewReady={handlePreviewReady} />
      )}

      {step === 'preview' && previewResult && uploadedFile && (
        <PreviewStep
          file={uploadedFile}
          previewResult={previewResult}
          onReset={handleReset}
          onSuccess={() => {
            if (onSuccess) onSuccess();
            handleClose();
          }}
        />
      )}
    </Drawer>
  );
};

export default ProductImportModal;
