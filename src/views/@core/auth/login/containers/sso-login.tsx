import { Button, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

const { Title } = Typography;

export const SsoLogin = () => {
  const { t } = useTranslation();

  return (
    <>
      <Space direction="vertical">
        <Title level={3}>{t('authority.ssoLogin.title')}</Title>
        <Button type="primary">{t('authority.ssoLogin.titleButton')}</Button>
      </Space>
    </>
  );
};
