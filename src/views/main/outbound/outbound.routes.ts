import { ExportOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { OUTBOUND_PATH } from './outbound.path';

const OutboundView = lazy(() => import('./index'));

const outboundRoutes: AppRouteRecordRaw[] = [
  {
    path: OUTBOUND_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.OUTBOUND,
      title: $t('common.menu.outbound'),
      icon: createElement(ExportOutlined),
    },
    children: [
      {
        index: true,
        Component: OutboundView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.outbound'),
          icon: createElement(ExportOutlined),
        },
      },
    ],
  },
];

export default outboundRoutes;
