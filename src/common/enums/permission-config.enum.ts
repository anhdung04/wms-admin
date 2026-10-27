export namespace NSPermissionConfig {
  export const PERMISSION_CODES = {
    // Nhập kho - Phiếu nhận hàng
    INBOUND: {
      VIEW: 'INBOUND.VIEW',
      CREATE: 'INBOUND.CREATE',
      UPDATE: 'INBOUND.UPDATE',
      PRINT: 'INBOUND.PRINT',
      EXPORT: 'INBOUND.EXPORT',
      UPLOAD: 'INBOUND.UPLOAD',
    },

    // Dữ liệu chủ - Kho hàng
    SETTING_WAREHOUSE: {
      VIEW: 'SETTING_WAREHOUSE.VIEW',
      CREATE: 'SETTING_WAREHOUSE.CREATE',
      UPDATE: 'SETTING_WAREHOUSE.UPDATE',
      DELETE: 'SETTING_WAREHOUSE.DELETE',
    },

    // Dữ liệu chủ - Khu vực
    SETTING_ZONE: {
      VIEW: 'SETTING_ZONE.VIEW',
      CREATE: 'SETTING_ZONE.CREATE',
      UPDATE: 'SETTING_ZONE.UPDATE',
      DELETE: 'SETTING_ZONE.DELETE',
    },

    // Dữ liệu chủ - Dãy
    SETTING_AISLE: {
      VIEW: 'SETTING_AISLE.VIEW',
      CREATE: 'SETTING_AISLE.CREATE',
      UPDATE: 'SETTING_AISLE.UPDATE',
      DELETE: 'SETTING_AISLE.DELETE',
    },

    // Dữ liệu chủ - Kệ
    SETTING_RACK: {
      VIEW: 'SETTING_RACK.VIEW',
      CREATE: 'SETTING_RACK.CREATE',
      UPDATE: 'SETTING_RACK.UPDATE',
      DELETE: 'SETTING_RACK.DELETE',
    },

    // Dữ liệu chủ - Tầng
    SETTING_LEVEL: {
      VIEW: 'SETTING_LEVEL.VIEW',
      CREATE: 'SETTING_LEVEL.CREATE',
      UPDATE: 'SETTING_LEVEL.UPDATE',
      DELETE: 'SETTING_LEVEL.DELETE',
    },

    // Dữ liệu chủ - Vị trí
    SETTING_LOCATION: {
      VIEW: 'SETTING_LOCATION.VIEW',
      CREATE: 'SETTING_LOCATION.CREATE',
      UPDATE: 'SETTING_LOCATION.UPDATE',
      DELETE: 'SETTING_LOCATION.DELETE',
    },

    // Dữ liệu chủ - Đơn vị tính
    SETTING_UOM: {
      VIEW: 'SETTING_UOM.VIEW',
      CREATE: 'SETTING_UOM.CREATE',
      UPDATE: 'SETTING_UOM.UPDATE',
      DELETE: 'SETTING_UOM.DELETE',
    },

    // Dữ liệu chủ - Danh mục sản phẩm
    SETTING_CATEGORY: {
      VIEW: 'SETTING_CATEGORY.VIEW',
      CREATE: 'SETTING_CATEGORY.CREATE',
      UPDATE: 'SETTING_CATEGORY.UPDATE',
      DELETE: 'SETTING_CATEGORY.DELETE',
    },

    // Dữ liệu chủ - Sản phẩm
    SETTING_PRODUCT: {
      VIEW: 'SETTING_PRODUCT.VIEW',
      CREATE: 'SETTING_PRODUCT.CREATE',
      UPDATE: 'SETTING_PRODUCT.UPDATE',
      DELETE: 'SETTING_PRODUCT.DELETE',
    },

    // Dữ liệu chủ - Đóng gói sản phẩm
    SETTING_PRODUCT_PACKING: {
      VIEW: 'SETTING_PRODUCT_PACKING.VIEW',
      CREATE: 'SETTING_PRODUCT_PACKING.CREATE',
      UPDATE: 'SETTING_PRODUCT_PACKING.UPDATE',
      DELETE: 'SETTING_PRODUCT_PACKING.DELETE',
    },

    // Dữ liệu chủ - Nhà cung cấp
    SETTING_SUPPLIER: {
      VIEW: 'SETTING_SUPPLIER.VIEW',
      CREATE: 'SETTING_SUPPLIER.CREATE',
      UPDATE: 'SETTING_SUPPLIER.UPDATE',
      DELETE: 'SETTING_SUPPLIER.DELETE',
    },

    // Dữ liệu chủ - Khách hàng
    SETTING_CUSTOMER: {
      VIEW: 'SETTING_CUSTOMER.VIEW',
      CREATE: 'SETTING_CUSTOMER.CREATE',
      UPDATE: 'SETTING_CUSTOMER.UPDATE',
      DELETE: 'SETTING_CUSTOMER.DELETE',
    },

    // Dữ liệu chủ - Đơn vị vận chuyển
    SETTING_CARRIER: {
      VIEW: 'SETTING_CARRIER.VIEW',
      CREATE: 'SETTING_CARRIER.CREATE',
      UPDATE: 'SETTING_CARRIER.UPDATE',
      DELETE: 'SETTING_CARRIER.DELETE',
    },
    // Xuất kho
    OUTBOUND: {
      VIEW: 'OUTBOUND.VIEW',
      CREATE: 'OUTBOUND.CREATE',
      ALLOCATE: 'OUTBOUND.ALLOCATE',
      PICK: 'OUTBOUND.PICK',
      PACK: 'OUTBOUND.PACK',
      SHIP: 'OUTBOUND.SHIP',
      REVERSE: 'OUTBOUND.REVERSE',
      CANCEL: 'OUTBOUND.CANCEL',
      HANDOVER: 'OUTBOUND.HANDOVER',
      WAVE: 'OUTBOUND.WAVE',
    },

    // Kiểm kê kho
    CYCLE_COUNT: {
      VIEW: 'CYCLE_COUNT.VIEW',
      CREATE: 'CYCLE_COUNT.CREATE',
      COUNT: 'CYCLE_COUNT.COUNT',
      COMPLETE: 'CYCLE_COUNT.COMPLETE',
      CANCEL: 'CYCLE_COUNT.CANCEL',
    },
  } as const;

  export const PERMISSION_MODULE_LABELS: Record<keyof typeof PERMISSION_CODES, string> = {
    INBOUND: 'Phiếu nhận hàng (Nhập kho)',
    OUTBOUND: 'Phiếu xuất hàng (Xuất kho)',
    CYCLE_COUNT: 'Kiểm kê kho (Cycle Count)',
    SETTING_WAREHOUSE: 'Quản lý Kho hàng',
    SETTING_ZONE: 'Quản lý Khu vực (Zone)',
    SETTING_AISLE: 'Quản lý Dãy (Aisle)',
    SETTING_RACK: 'Quản lý Kệ (Rack)',
    SETTING_LEVEL: 'Quản lý Tầng (Level)',
    SETTING_LOCATION: 'Quản lý Vị trí (Location)',
    SETTING_UOM: 'Quản lý Đơn vị tính',
    SETTING_CATEGORY: 'Quản lý Danh mục sản phẩm',
    SETTING_PRODUCT: 'Quản lý Sản phẩm',
    SETTING_PRODUCT_PACKING: 'Quản lý Đóng gói sản phẩm',
    SETTING_SUPPLIER: 'Quản lý Nhà cung cấp',
    SETTING_CUSTOMER: 'Quản lý Khách hàng',
    SETTING_CARRIER: 'Quản lý Đơn vị vận chuyển',
  } as const;

  export const ROUTE_PERMISSION_MAP: Record<string, keyof typeof PERMISSION_CODES> = {
    // Nhập kho
    '/inbound': 'INBOUND',

    // Xuất kho
    '/outbound': 'OUTBOUND',

    // Dữ liệu chủ
    '/master-data/warehouse': 'SETTING_WAREHOUSE',
    '/master-data/zone': 'SETTING_ZONE',
    '/master-data/aisle': 'SETTING_AISLE',
    '/master-data/rack': 'SETTING_RACK',
    '/master-data/level': 'SETTING_LEVEL',
    '/master-data/location': 'SETTING_LOCATION',
    '/master-data/uom': 'SETTING_UOM',
    '/master-data/category': 'SETTING_CATEGORY',
    '/master-data/product': 'SETTING_PRODUCT',
    '/master-data/product-packaging': 'SETTING_PRODUCT_PACKING',
    '/master-data/supplier': 'SETTING_SUPPLIER',
    '/master-data/customer': 'SETTING_CUSTOMER',
    '/master-data/carrier': 'SETTING_CARRIER',
  } as const;
}
