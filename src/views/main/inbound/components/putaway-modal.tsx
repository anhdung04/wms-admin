import { SaveOutlined, SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Modal, Select, Space, Table, message } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import type { InboundType, PutawaySuggestionType, SuggestPutawayRes } from '~/api/inbound/types';
import { locationApi } from '~/api/location';
import { LocationTypeEnum } from '~/api/location/types';
import type { LocationType } from '~/api/location/types';

import {
  formatPutawayTaskLabel,
  getReadyPutawayTasks,
} from '../utils/putaway-task-options';

interface PutawayModalProps {
  open: boolean;
  inbound: InboundType | null;
  initialLpnId?: string | null;
  onClose: () => void;
  onSuccess?: (detail: InboundType) => void;
}

export const PutawayModal = ({
  open,
  inbound,
  initialLpnId,
  onClose,
  onSuccess,
}: PutawayModalProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<PutawaySuggestionType[]>([]);
  const [suggestMeta, setSuggestMeta] = useState<SuggestPutawayRes | null>(null);
  const [storageLocations, setStorageLocations] = useState<LocationType[]>([]);

  const readyTasks = useMemo(
    () => getReadyPutawayTasks(inbound?.putawayTasks),
    [inbound?.putawayTasks],
  );

  useEffect(() => {
    if (!open || !inbound) return;
    form.resetFields();
    setSuggestions([]);
    setSuggestMeta(null);
    const defaultLpnId =
      initialLpnId ?? (readyTasks.length === 1 ? readyTasks[0].lpnId : undefined);
    if (defaultLpnId) {
      form.setFieldsValue({ lpnId: defaultLpnId });
    }
    locationApi
      .getOptions({ warehouseId: inbound.warehouseId, locationType: LocationTypeEnum.STORAGE })
      .then(setStorageLocations)
      .catch(() => setStorageLocations([]));
  }, [open, inbound, form, initialLpnId, readyTasks]);

  const handleSuggest = async () => {
    if (!inbound) return;
    const lpnId = form.getFieldValue('lpnId')?.trim();
    if (!lpnId) {
      message.warning(t('inbound.validation.lpnIdRequired'));
      return;
    }
    setIsSuggesting(true);
    try {
      const res = await inboundApi.suggestPutaway(inbound.id, lpnId);
      setSuggestions(res.suggestions ?? []);
      setSuggestMeta(res);
      if (res.suggestions?.[0]) {
        form.setFieldsValue({ toLocationId: res.suggestions[0].locationId });
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.suggestError'));
      setSuggestions([]);
      setSuggestMeta(null);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleSubmit = async (values: { lpnId: string; toLocationId: string }) => {
    if (!inbound) return;
    setIsSubmitting(true);
    try {
      const detail = await inboundApi.confirmPutaway(inbound.id, {
        lpnId: values.lpnId.trim(),
        toLocationId: values.toLocationId,
      });
      message.success(t('inbound.messages.putawaySuccess'));
      onClose();
      onSuccess?.(detail);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err?.message || t('inbound.messages.putawayError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title={t('inbound.putawayTitle')}
      open={open}
      onCancel={onClose}
      destroyOnClose
      width={640}
      footer={
        <Space>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="primary" icon={<SaveOutlined />} loading={isSubmitting} onClick={() => form.submit()}>
            {t('inbound.actions.confirmPutaway')}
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
          {readyTasks.length > 0 ? (
            <Select
              showSearch
              optionFilterProp="label"
              placeholder={t('inbound.placeholders.selectLpn')}
              options={readyTasks.map(task => ({
                value: task.lpnId,
                label: formatPutawayTaskLabel(task),
              }))}
              onChange={() => {
                setSuggestions([]);
                setSuggestMeta(null);
              }}
            />
          ) : (
            <Input.Search
              enterButton={
                <Button icon={<SearchOutlined />} loading={isSuggesting}>
                  {t('inbound.actions.suggest')}
                </Button>
              }
              onSearch={handleSuggest}
            />
          )}
        </Form.Item>

        {readyTasks.length > 0 && (
          <Form.Item>
            <Button icon={<SearchOutlined />} loading={isSuggesting} onClick={() => void handleSuggest()}>
              {t('inbound.actions.suggest')}
            </Button>
          </Form.Item>
        )}

        {suggestMeta && (
          <Alert
            className="mb-3"
            type="info"
            showIcon
            message={t('inbound.labels.qcStatus', { status: suggestMeta.qcStatus })}
          />
        )}

        {suggestions.length > 0 && (
          <Table
            size="small"
            pagination={false}
            className="mb-3"
            rowKey="locationId"
            dataSource={suggestions}
            columns={[
              { title: t('inbound.fields.location'), dataIndex: 'code', key: 'code' },
              { title: t('inbound.fields.reason'), dataIndex: 'reason', key: 'reason' },
              {
                title: t('common.action'),
                key: 'action',
                render: (_: unknown, row: PutawaySuggestionType) => (
                  <Button
                    size="small"
                    type="link"
                    onClick={() => form.setFieldsValue({ toLocationId: row.locationId })}
                  >
                    {t('inbound.actions.useLocation')}
                  </Button>
                ),
              },
            ]}
          />
        )}

        <Form.Item
          name="toLocationId"
          label={t('inbound.fields.targetLocation')}
          rules={[{ required: true, message: t('inbound.validation.locationRequired') }]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            options={storageLocations.map(loc => ({
              value: loc.id,
              label: `${loc.code} - ${loc.name}`,
            }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
