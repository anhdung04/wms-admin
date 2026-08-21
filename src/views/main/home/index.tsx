import { BasicContent } from '~/components';
import { useAccountStore } from '~/store';

import { Card, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();
  const fullName = useAccountStore(state => state.fullName);
  const greetingName = fullName ? `, ${fullName}` : '';

  return (
    <BasicContent>
      <Card>
        <Typography.Title level={3} className="!mt-0">
          {t('home.welcome', { name: greetingName })}
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="!mb-0">
          {t('home.description')}
        </Typography.Paragraph>
      </Card>
    </BasicContent>
  );
}
