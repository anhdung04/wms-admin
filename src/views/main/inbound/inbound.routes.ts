import { ImportOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { INBOUND_PATH } from './inbound.path';

const InboundView = lazy(() => import('./index'));

const inboundRoutes: AppRouteRecordRaw[] = [
  {
    path: INBOUND_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.INBOUND,
      title: $t('common.menu.inbound'),
      icon: createElement(ImportOutlined),
    },
    children: [
      {
        index: true,
        Component: InboundView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.inbound'),
          icon: createElement(ImportOutlined),
        },
      },
    ],
  },
];

export default inboundRoutes;
