import logo from '~/assets/svg/logo.svg?url';
import Banner from '~/assets/svg/banner.svg?react';
import { LanguageButton } from '~/layout/layout-header/components/language-button';
import { ThemeButton } from '~/layout/layout-header/components/theme-button';

import { Col, Grid, Row, theme } from 'antd';
import { useTranslation } from 'react-i18next';

import { PasswordLogin } from './containers';

export default function Login() {
  const { token } = theme.useToken();
  const { t } = useTranslation();
  const screens = Grid.useBreakpoint();
  const isCompact = !screens.lg && !screens.xl && !screens.xxl;

  return (
    <div style={{ backgroundColor: token.colorBgContainer }}>
      <header className="z-10 absolute flex items-center right-3 top-3 left-3">
        <div className="text-colorText flex flex-1 items-center">
          <img alt="App Logo" src={logo} className="mr-2 w-11" />
          <h1 className="m-0 text-xl font-medium">{import.meta.env.VITE_GLOB_APP_TITLE}</h1>
        </div>
        <div className="flex items-center">
          <ThemeButton />
          <LanguageButton className="px-2" />
        </div>
      </header>
      <div className="flex items-center overflow-hidden h-full">
        <Row className="h-screen w-full">
          <Col
            xs={0}
            sm={0}
            lg={15}
            style={{
              backgroundImage: `radial-gradient(${token.colorBgContainer}, ${token.colorPrimaryBg})`,
            }}
          >
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <Banner className="h-64 motion-safe:animate-bounceInDownOutUp" />
              <div className="text-xl text-colorTextSecondary mt-6 font-sans lg:text-2xl">
                {t('authority.pageTitle')}
              </div>
              <div className="text-colorTextTertiary mt-2">{t('authority.pageDescription')}</div>
            </div>
          </Col>

          <Col
            xs={24}
            sm={24}
            lg={9}
            className="relative flex flex-col justify-center px-6 py-10 xl:px-8"
            style={
              isCompact
                ? {
                    backgroundImage: `radial-gradient(${token.colorBgContainer}, ${token.colorPrimaryBg})`,
                  }
                : {}
            }
          >
            <div className="w-full sm:mx-auto md:max-w-md">
              <PasswordLogin />
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}
