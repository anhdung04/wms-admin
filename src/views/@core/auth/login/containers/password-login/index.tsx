import { Button, Form, Input, Space } from 'antd';
import { useTranslation } from 'react-i18next';

import { usePasswordLogin } from './use-password-login';

const FORM_INITIAL_VALUES = {
  username: '',
  password: '',
};

export const PasswordLogin = () => {
  const { t } = useTranslation();
  const { loading, passwordLoginForm, handleFinish } = usePasswordLogin();

  return (
    <>
      <Space direction="vertical">
        <h2 className="text-colorText mb-3 text-3xl font-bold leading-9 tracking-tight lg:text-4xl">
          {t('authority.welcomeBack')}
        </h2>
        <p className="lg:text-base text-sm text-colorTextSecondary">{t('authority.loginDescription')}</p>
      </Space>

      <Form
        name="passwordLoginForm"
        form={passwordLoginForm}
        layout="vertical"
        initialValues={FORM_INITIAL_VALUES}
        onFinish={handleFinish}
      >
        <Form.Item
          label={t('authority.username')}
          name="username"
          rules={[{ required: true, message: t('form.username.required') }]}
        >
          <Input placeholder={t('form.username.required')} autoComplete="username" />
        </Form.Item>

        <Form.Item
          label={t('authority.password')}
          name="password"
          rules={[
            { required: true, message: t('form.password.required') },
            { min: 6, message: t('form.password.invalid') },
          ]}
        >
          <Input.Password placeholder={t('form.password.required')} autoComplete="current-password" />
        </Form.Item>

        <Form.Item>
          <Button block type="primary" htmlType="submit" loading={loading}>
            {t('authority.login')}
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};
