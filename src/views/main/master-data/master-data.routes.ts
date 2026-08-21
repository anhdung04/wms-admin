import { BookOutlined, ShopOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { MASTER_DATA_PATH, WAREHOUSE_PATH } from './master-data.path';

const WarehouseView = lazy(() => import('~/views/main/master-data/warehouse'));

const routes: AppRouteRecordRaw[] = [
  {
    path: MASTER_DATA_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.MASTER_DATA,
      title: $t('common.menu.masterData'),
      icon: createElement(BookOutlined),
    },
    children: [
      {
        path: WAREHOUSE_PATH,
        Component: WarehouseView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.warehouse'),
          icon: createElement(ShopOutlined),
        },
      },
    ],
  },
];

export default routes;
