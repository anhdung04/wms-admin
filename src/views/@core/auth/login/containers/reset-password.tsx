import { BasicButton } from '~/components';

import { LeftOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space, Typography } from 'antd';
import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { useToat } from '~/hooks/use-toast';
import { useAuthStore } from '~/store';
import { FormModeContext } from '../form-mode-context';

const { Title } = Typography;

const FORM_INITIAL_VALUES = {
  newPassword: '',
  confirmPassword: '',
};
export type ResetPasswordFormType = typeof FORM_INITIAL_VALUES;

export function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [resetPasswordForm] = Form.useForm();
  const { t } = useTranslation();
  const { setFormMode } = useContext(FormModeContext);
  const toast = useToat();
  const { resetPassword } = useAuthStore();
  const [searchParam] = useSearchParams();
  const accountId = searchParam.get('accountId');
  const expired = searchParam.get('expired');

  const handleFinish = async () => {
    try {
      const data = resetPasswordForm.getFieldsValue();
      if (data.newPassword !== data.confirmNewPassword) {
        toast.error(t('form.confirmNewPassword.notMatch'));
        return;
      }
      await resetPassword({
        accountId,
        newPassword: data.newPassword,
        confirmNewPassword: data.confirmNewPassword,
        expired,
      });
      setLoading(true);
      toast.success(t('authority.resetPasswordSuccess'));
      setTimeout(() => {
        setLoading(false);
        window.location.href = '/login';
      }, 2000);
    } catch (error) {
      toast.handleError(error);
      setLoading(false);
    }
  };

  return (
    <>
      <Space direction="vertical" className="mb-5">
        <Title level={3}>{t('authority.resetPassword')}</Title>
        {/* <p className="text-xs opacity-80">{t('authority.forgotPasswordSubtitle')}</p> */}
      </Space>

      <Form
        name="resetPasswordForm"
        form={resetPasswordForm}
        layout="vertical"
        initialValues={FORM_INITIAL_VALUES}
        onFinish={handleFinish}
      >
        <Form.Item
          label={t('authority.newPassword')}
          name="newPassword"
          rules={[
            {
              required: true,
              message: t('form.newPassword.required'),
            },
          ]}
        >
          <Input type="password" placeholder={t('form.newPassword.required')} />
        </Form.Item>
        <Form.Item
          label={t('authority.confirmNewPassword')}
          name="confirmNewPassword"
          rules={[
            {
              required: true,
              message: t('form.confirmNewPassword.required'),
            },
          ]}
        >
          <Input type="password" placeholder={t('form.confirmNewPassword.required')} />
        </Form.Item>

        <Form.Item>
          <Button block type="primary" htmlType="submit" className="mb-2" loading={loading}>
            {t('authority.confirmResetPassword')}
          </Button>
        </Form.Item>

        <div className="text-sm text-center">
          <BasicButton
            type="link"
            icon={<LeftOutlined />}
            className="px-1"
            onPointerDown={() => {
              setFormMode('login');
            }}
          >
            {t('common.back')}
          </BasicButton>
        </div>
      </Form>
    </>
  );
}
