import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  PartitionOutlined,
  SafetyCertificateOutlined,
  SaveOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Segmented,
  Select,
  Space,
  Tag,
  Typography,
  message,
  theme,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inboundApi } from '~/api/inbound';
import type { InboundType, QcInboundLineReq } from '~/api/inbound/types';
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

type QcModeType = 'FULL' | 'SPLIT';

interface FormValues {
  lpnId: string;
  mode: QcModeType;
  result?: (typeof QcResult)[keyof typeof QcResult];
  passQty?: number;
  failQty?: number;
  failNote?: string;
  damageQty?: number;
  damageNote?: string;
  note?: string;
}

export const QcModal = ({ open, inbound, initialLpnId, onClose, onSuccess }: QcModalProps) => {
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const [form] = useForm<FormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingTasks = useMemo(
    () => getPendingQcTasks(inbound?.putawayTasks),
    [inbound?.putawayTasks],
  );

  const selectedLpnId = Form.useWatch('lpnId', form);
  const currentMode = (Form.useWatch('mode', form) as QcModeType) ?? 'FULL';
  const passQty = Number(Form.useWatch('passQty', form) ?? 0);
  const failQty = Number(Form.useWatch('failQty', form) ?? 0);
  const damageQty = Number(Form.useWatch('damageQty', form) ?? 0);

  const selectedTask = useMemo(
    () => pendingTasks.find(task => task.lpnId === selectedLpnId),
    [pendingTasks, selectedLpnId],
  );

  const matchedItem = useMemo(
    () => inbound?.items?.find(item => item.id === selectedTask?.inboundItemId),
    [inbound?.items, selectedTask?.inboundItemId],
  );
  const uomName = selectedTask?.inboundItem?.uom?.name || matchedItem?.uom?.name || '';

  const totalQuantity = selectedTask?.quantity ?? 0;
  const allocatedQty = passQty + failQty + damageQty;
  const remainingQty = totalQuantity - allocatedQty;
  const isAllocationValid = totalQuantity > 0 ? allocatedQty === totalQuantity : allocatedQty > 0;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    const defaultLpnId =
      initialLpnId ?? (pendingTasks.length === 1 ? pendingTasks[0].lpnId : undefined);
    const targetTask = defaultLpnId
      ? pendingTasks.find(task => task.lpnId === defaultLpnId)
      : (pendingTasks[0] ?? null);

    const initialTotal = targetTask?.quantity ?? 0;

    form.setFieldsValue({
      lpnId: defaultLpnId,
      mode: 'FULL',
      result: QcResult.PASS,
      passQty: initialTotal,
      failQty: 0,
      damageQty: 0,
    });
  }, [open, form, initialLpnId, pendingTasks]);

  const handleLpnSelect = (newLpnId: string) => {
    const task = pendingTasks.find(t => t.lpnId === newLpnId);
    const newTotal = task?.quantity ?? 0;
    form.setFieldsValue({
      lpnId: newLpnId,
      passQty: newTotal,
      failQty: 0,
      damageQty: 0,
    });
  };

  const handleModeChange = (modeValue: QcModeType) => {
    form.setFieldsValue({ mode: modeValue });
    if (modeValue === 'SPLIT') {
      if (passQty === 0 && failQty === 0 && damageQty === 0 && totalQuantity > 0) {
        form.setFieldsValue({
          passQty: totalQuantity,
          failQty: 0,
          damageQty: 0,
        });
      }
    }
  };

  const handleSetAllPass = () => {
    form.setFieldsValue({
      passQty: totalQuantity,
      failQty: 0,
      damageQty: 0,
    });
  };

  const handleSetAllFail = () => {
    form.setFieldsValue({
      passQty: 0,
      failQty: totalQuantity,
      damageQty: 0,
    });
  };

  const handleFillRemainingToPass = () => {
    if (remainingQty > 0) {
      form.setFieldsValue({
        passQty: passQty + remainingQty,
      });
    }
  };

  const handleSubmit = async (values: FormValues) => {
    if (!inbound) return;

    if (values.mode === 'SPLIT') {
      if (totalQuantity > 0 && allocatedQty !== totalQuantity) {
        message.error(
          t('inbound.validation.qcQuantityMismatch', {
            allocated: allocatedQty,
            total: totalQuantity,
          }),
        );
        return;
      }

      const lines: QcInboundLineReq[] = [];
      if (passQty > 0) {
        lines.push({
          result: QcResult.PASS,
          quantity: passQty,
        });
      }
      if (failQty > 0) {
        lines.push({
          result: QcResult.FAIL,
          quantity: failQty,
          note: values.failNote?.trim() || undefined,
        });
      }
      if (damageQty > 0) {
        lines.push({
          result: QcResult.DAMAGE,
          quantity: damageQty,
          note: values.damageNote?.trim() || undefined,
        });
      }

      if (lines.length === 0) {
        message.error(t('inbound.validation.qcQuantityMinOne'));
        return;
      }

      setIsSubmitting(true);
      try {
        const detail = await inboundApi.qc(inbound.id, {
          lpnId: values.lpnId.trim(),
          lines,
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
      return;
    }

    // values.mode === 'FULL'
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

  const isSubmitDisabled =
    isSubmitting || (currentMode === 'SPLIT' && totalQuantity > 0 && !isAllocationValid);

  return (
    <Modal
      title={
        <Space>
          <SafetyCertificateOutlined style={{ color: token.colorPrimary }} />
          <span>{t('inbound.qcTitle')}</span>
        </Space>
      }
      open={open}
      onCancel={onClose}
      destroyOnClose
      width={640}
      footer={
        <Space>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isSubmitting}
            disabled={isSubmitDisabled}
            onClick={() => form.submit()}
          >
            {t('inbound.actions.submitQc')}
          </Button>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ mode: 'FULL', result: QcResult.PASS }}
        onFinish={handleSubmit}
      >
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
              onChange={handleLpnSelect}
              options={pendingTasks.map(task => ({
                value: task.lpnId,
                label: formatPutawayTaskLabel(task),
              }))}
            />
          ) : (
            <Input placeholder={t('inbound.hints.lpnId')} />
          )}
        </Form.Item>

        {selectedTask && (
          <div
            style={{
              marginBottom: 16,
              padding: '12px 16px',
              borderRadius: token.borderRadiusLG,
              backgroundColor: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Row gutter={[16, 8]} align="middle">
              <Col span={14}>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {t('inbound.fields.product')}
                </Typography.Text>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {selectedTask.inboundItem?.product
                    ? `${selectedTask.inboundItem.product.sku} · ${selectedTask.inboundItem.product.name}`
                    : selectedTask.inboundItemId}
                </div>
                {selectedTask.fromLocation && (
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    <Typography.Text type="secondary">
                      {t('inbound.fields.stagingLocation')}
:
{' '}
                    </Typography.Text>
                    <Typography.Text strong>{selectedTask.fromLocation.code}</Typography.Text>
                  </div>
                )}
              </Col>
              <Col span={10} style={{ textAlign: 'right' }}>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {t('inbound.fields.lpnQuantity')}
                </Typography.Text>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: token.colorPrimary,
                    lineHeight: 1.2,
                  }}
                >
                  {totalQuantity}
{' '}
                  {uomName && (
                    <span style={{ fontSize: 13, fontWeight: 400, color: token.colorTextSecondary }}>
                      {uomName}
                    </span>
                  )}
                </div>
              </Col>
            </Row>
          </div>
        )}

        <Form.Item name="mode" label={t('inbound.fields.qcMode')} style={{ marginBottom: 16 }}>
          <Segmented<QcModeType>
            block
            value={currentMode}
            onChange={handleModeChange}
            options={[
              {
                value: 'FULL',
                label: (
                  <Space>
                    <CheckCircleOutlined />
                    <span>{t('inbound.fields.qcModeFull')}</span>
                  </Space>
                ),
              },
              {
                value: 'SPLIT',
                label: (
                  <Space>
                    <PartitionOutlined />
                    <span>{t('inbound.fields.qcModeSplit')}</span>
                  </Space>
                ),
              },
            ]}
          />
        </Form.Item>

        {currentMode === 'FULL' ? (
          <>
            <Form.Item
              name="result"
              label={t('inbound.fields.qcResult')}
              rules={[{ required: true, message: t('inbound.validation.qcResultRequired') }]}
            >
              <Select
                options={Object.values(QcResult).map(result => ({
                  value: result,
                  label: (
                    <Space>
                      {result === QcResult.PASS && <Tag color="success">{t(`inbound.qcResult.${result}`)}</Tag>}
                      {result === QcResult.FAIL && <Tag color="warning">{t(`inbound.qcResult.${result}`)}</Tag>}
                      {result === QcResult.DAMAGE && <Tag color="error">{t(`inbound.qcResult.${result}`)}</Tag>}
                    </Space>
                  ),
                }))}
              />
            </Form.Item>
          </>
        ) : (
          <div
            style={{
              padding: 16,
              borderRadius: token.borderRadiusLG,
              backgroundColor: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Typography.Text strong style={{ fontSize: 13 }}>
                {t('inbound.fields.qcModeSplit')}
              </Typography.Text>
              <Space size="small">
                <Button size="small" onClick={handleSetAllPass}>
                  {t('inbound.fields.allPass')}
                </Button>
                <Button size="small" onClick={handleSetAllFail}>
                  {t('inbound.fields.allFail')}
                </Button>
              </Space>
            </div>

            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Row gutter={12} align="middle">
                  <Col span={10}>
                    <Space>
                      <Tag color="success" style={{ margin: 0 }}>
                        {t('inbound.qcResult.PASS')}
                      </Tag>
                      <Typography.Text>{t('inbound.fields.passQty')}</Typography.Text>
                    </Space>
                  </Col>
                  <Col span={14}>
                    <Form.Item name="passQty" noStyle>
                      <InputNumber
                        min={0}
                        max={totalQuantity || undefined}
                        precision={0}
                        style={{ width: '100%' }}
                        placeholder="0"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col span={24}>
                <Row gutter={12} align="middle">
                  <Col span={10}>
                    <Space>
                      <Tag color="warning" style={{ margin: 0 }}>
                        {t('inbound.qcResult.FAIL')}
                      </Tag>
                      <Typography.Text>{t('inbound.fields.failQty')}</Typography.Text>
                    </Space>
                  </Col>
                  <Col span={14}>
                    <Form.Item name="failQty" noStyle>
                      <InputNumber
                        min={0}
                        max={totalQuantity || undefined}
                        precision={0}
                        style={{ width: '100%' }}
                        placeholder="0"
                      />
                    </Form.Item>
                  </Col>
                </Row>
                {failQty > 0 && (
                  <div style={{ marginTop: 8, paddingLeft: 12 }}>
                    <Form.Item name="failNote" noStyle>
                      <Input
                        size="small"
                        placeholder={t('inbound.fields.failNote')}
                        maxLength={200}
                      />
                    </Form.Item>
                  </div>
                )}
              </Col>

              <Col span={24}>
                <Row gutter={12} align="middle">
                  <Col span={10}>
                    <Space>
                      <Tag color="error" style={{ margin: 0 }}>
                        {t('inbound.qcResult.DAMAGE')}
                      </Tag>
                      <Typography.Text>{t('inbound.fields.damageQty')}</Typography.Text>
                    </Space>
                  </Col>
                  <Col span={14}>
                    <Form.Item name="damageQty" noStyle>
                      <InputNumber
                        min={0}
                        max={totalQuantity || undefined}
                        precision={0}
                        style={{ width: '100%' }}
                        placeholder="0"
                      />
                    </Form.Item>
                  </Col>
                </Row>
                {damageQty > 0 && (
                  <div style={{ marginTop: 8, paddingLeft: 12 }}>
                    <Form.Item name="damageNote" noStyle>
                      <Input
                        size="small"
                        placeholder={t('inbound.fields.damageNote')}
                        maxLength={200}
                      />
                    </Form.Item>
                  </div>
                )}
              </Col>
            </Row>

            <Divider style={{ margin: '12px 0' }} />

            {totalQuantity > 0 && (
              <div>
                {allocatedQty === totalQuantity ? (
                  <Alert
                    type="success"
                    showIcon
                    icon={<CheckCircleOutlined />}
                    message={
                      <span>
                        {t('inbound.fields.totalAllocated')}
:
<strong>{allocatedQty}</strong>
{' '}
/
{' '}
                        {totalQuantity}
{' '}
(Đạt:
{passQty}
, Không đạt:
{failQty}
, Hỏng:
{damageQty}
)
                      </span>
                    }
                  />
                ) : allocatedQty < totalQuantity ? (
                  <Alert
                    type="warning"
                    showIcon
                    icon={<WarningOutlined />}
                    message={
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <span>
                          {t('inbound.fields.totalAllocated')}
:
<strong>{allocatedQty}</strong>
{' '}
/
{' '}
                          {totalQuantity}
{' '}
(
{t('inbound.fields.remainingQty')}
:
{' '}
                          <strong>{remainingQty}</strong>
)
                        </span>
                        <Button
                          size="small"
                          type="link"
                          style={{ padding: 0 }}
                          onClick={handleFillRemainingToPass}
                        >
                          +
{' '}
{t('inbound.fields.fillRemaining')}
                        </Button>
                      </div>
                    }
                  />
                ) : (
                  <Alert
                    type="error"
                    showIcon
                    icon={<CloseCircleOutlined />}
                    message={
                      <span>
                        {t('inbound.fields.totalAllocated')}
:
<strong>{allocatedQty}</strong>
{' '}
/
{' '}
                        {totalQuantity}
{' '}
(Vượt quá
<strong>{allocatedQty - totalQuantity}</strong>
)
                      </span>
                    }
                  />
                )}
              </div>
            )}
          </div>
        )}

        <Form.Item name="note" label={t('inbound.fields.note')}>
          <Input.TextArea rows={2} maxLength={2000} placeholder={t('inbound.fields.note')} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
