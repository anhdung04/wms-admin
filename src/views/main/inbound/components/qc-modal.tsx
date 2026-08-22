import { SaveOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import type { InboundType } from '~/api/inbound/types';
import { QcResult } from '~/api/inbound/types';
import {
  formatPutawayTaskLabel,
  getPendingQcTasks,
} from '../utils/putaway-task-options';

interface QcModalProps {
  open: boolean;
  inbound: InboundType | null;
  initialLpnId?: string | null;
  onClose: () => void;
  onSuccess?: (detail: InboundType) => void;
}

export const QcModal = ({ open, inbound, initialLpnId, onClose, onSuccess }: QcModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingTasks = useMemo(
    () => getPendingQcTasks(inbound?.putawayTasks),
    [inbound?.putawayTasks],
  );

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    const defaultLpnId =
      initialLpnId ?? (pendingTasks.length === 1 ? pendingTasks[0].lpnId : undefined);
    if (defaultLpnId) {
      form.setFieldsValue({ lpnId: defaultLpnId });
    }
  }, [open, form, initialLpnId, pendingTasks]);

  const handleSubmit = async (values: { lpnId: string; result: string; note?: string }) => {
    if (!inbound) return;
    setIsSubmitting(true);
    try {
      const detail = await inboundApi.qc(inbound.id, {
        lpnId: values.lpnId.trim(),
        result: values.result as (typeof QcResult)[keyof typeof QcResult],
        note: values.note?.trim() || undefined,
      });
      message.success(t('inbound.messages.qcSuccess'));
      onClose();
      onSuccess?.(detail);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.qcError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title={t('inbound.qcTitle')}
      open={open}
      onCancel={onClose}
      destroyOnClose
      footer={
        <Space>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="primary" icon={<SaveOutlined />} loading={isSubmitting} onClick={() => form.submit()}>
            {t('inbound.actions.submitQc')}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="lpnId"
          label={t('inbound.fields.lpnId')}
          extra={t('inbound.hints.lpnSelect')}
          rules={[{ required: true, message: t('inbound.validation.lpnIdRequired') }]}
        >
          {pendingTasks.length > 0 ? (
            <Select
              showSearch
              optionFilterProp="label"
              placeholder={t('inbound.placeholders.selectLpn')}
              options={pendingTasks.map(task => ({
                value: task.lpnId,
                label: formatPutawayTaskLabel(task),
              }))}
            />
          ) : (
            <Input placeholder={t('inbound.hints.lpnId')} />
          )}
        </Form.Item>
        <Form.Item
          name="result"
          label={t('inbound.fields.qcResult')}
          rules={[{ required: true, message: t('inbound.validation.qcResultRequired') }]}
        >
          <Select
            options={Object.values(QcResult).map(result => ({
              value: result,
              label: t(`inbound.qcResult.${result}`),
            }))}
          />
        </Form.Item>
        <Form.Item name="note" label={t('inbound.fields.note')}>
          <Input.TextArea rows={3} maxLength={2000} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
