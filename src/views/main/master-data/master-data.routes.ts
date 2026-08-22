import {
  ApartmentOutlined,
  AppstoreOutlined,
  BookOutlined,
  CarOutlined,
  ClusterOutlined,
  EnvironmentOutlined,
  InboxOutlined,
  InsertRowAboveOutlined,
  InsertRowLeftOutlined,
  ShopOutlined,
  ShoppingOutlined,
  TagOutlined,
  TeamOutlined,
  IdcardOutlined,
} from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import {
  AISLE_PATH,
  CARRIER_PATH,
  CATEGORY_PATH,
  CUSTOMER_PATH,
  LEVEL_PATH,
  LOCATION_PATH,
  MASTER_DATA_PATH,
  PRODUCT_PATH,
  PRODUCT_PACKAGING_PATH,
  RACK_PATH,
  SUPPLIER_PATH,
  UOM_PATH,
  WAREHOUSE_PATH,
  ZONE_PATH,
} from './master-data.path';

const WarehouseView = lazy(() => import('~/views/main/master-data/warehouse'));
const ZoneView = lazy(() => import('~/views/main/master-data/zone'));
const AisleView = lazy(() => import('~/views/main/master-data/aisle'));
const RackView = lazy(() => import('~/views/main/master-data/rack'));
const LevelView = lazy(() => import('~/views/main/master-data/level'));
const LocationView = lazy(() => import('~/views/main/master-data/location'));
const UomView = lazy(() => import('~/views/main/master-data/uom'));
const CategoryView = lazy(() => import('~/views/main/master-data/category'));
const ProductView = lazy(() => import('~/views/main/master-data/product'));
const ProductPackagingView = lazy(() => import('~/views/main/master-data/product-packaging'));
const SupplierView = lazy(() => import('~/views/main/master-data/supplier'));
const CustomerView = lazy(() => import('~/views/main/master-data/customer'));
const CarrierView = lazy(() => import('~/views/main/master-data/carrier'));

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
      {
        path: LEVEL_PATH,
        Component: LevelView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.level'),
          icon: createElement(InsertRowLeftOutlined),
        },
      },
      {
        path: LOCATION_PATH,
        Component: LocationView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.location'),
          icon: createElement(EnvironmentOutlined),
        },
      },
      {
        path: UOM_PATH,
        Component: UomView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.uom'),
          icon: createElement(TagOutlined),
        },
      },
      {
        path: CATEGORY_PATH,
        Component: CategoryView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.category'),
          icon: createElement(AppstoreOutlined),
        },
      },
      {
        path: PRODUCT_PATH,
        Component: ProductView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.product'),
          icon: createElement(ShoppingOutlined),
        },
      },
      {
        path: PRODUCT_PACKAGING_PATH,
        Component: ProductPackagingView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.productPackaging'),
          icon: createElement(InboxOutlined),
        },
      },
      {
        path: SUPPLIER_PATH,
        Component: SupplierView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.supplier'),
          icon: createElement(TeamOutlined),
        },
      },
      {
        path: CUSTOMER_PATH,
        Component: CustomerView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.customer'),
          icon: createElement(IdcardOutlined),
        },
      },
      {
        path: CARRIER_PATH,
        Component: CarrierView,
        handle: {
          keepAlive: false,
          title: $t('common.menu.carrier'),
          icon: createElement(CarOutlined),
        },
      },
    ],
  },
];

export default routes;
