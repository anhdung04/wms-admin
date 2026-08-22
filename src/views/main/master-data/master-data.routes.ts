import {
  ApartmentOutlined,
  BookOutlined,
  ClusterOutlined,
  InsertRowAboveOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { AISLE_PATH, MASTER_DATA_PATH, RACK_PATH, WAREHOUSE_PATH, ZONE_PATH } from './master-data.path';

const WarehouseView = lazy(() => import('~/views/main/master-data/warehouse'));
const ZoneView = lazy(() => import('~/views/main/master-data/zone'));
const AisleView = lazy(() => import('~/views/main/master-data/aisle'));
const RackView = lazy(() => import('~/views/main/master-data/rack'));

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
      {
        path: ZONE_PATH,
        Component: ZoneView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.zone'),
          icon: createElement(ClusterOutlined),
        },
      },
      {
        path: AISLE_PATH,
        Component: AisleView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.aisle'),
          icon: createElement(ApartmentOutlined),
        },
      },
      {
        path: RACK_PATH,
        Component: RackView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.rack'),
          icon: createElement(InsertRowAboveOutlined),
        },
      },
    ],
  },
];

export default routes;
