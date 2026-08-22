import { DatabaseOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { INVENTORY_PATH } from './inventory.path';

const InventoryView = lazy(() => import('~/views/main/inventory'));

const routes: AppRouteRecordRaw[] = [
  {
    path: INVENTORY_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.INVENTORY,
      title: $t('common.menu.inventory'),
      icon: createElement(DatabaseOutlined),
    },
    children: [
      {
        index: true,
        Component: InventoryView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.inventory'),
          icon: createElement(DatabaseOutlined),
        },
      },
    ],
  },
];

export default routes;
