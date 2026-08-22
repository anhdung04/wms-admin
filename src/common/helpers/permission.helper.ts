import { useAccountStore } from '~/store';

/** Permission codes aligned with wms_api PERMISSION_CODES */
export const PERMISSION_CODES = {
  SETTING_WAREHOUSE: {
    VIEW: 'SETTING_WAREHOUSE.VIEW',
    CREATE: 'SETTING_WAREHOUSE.CREATE',
    UPDATE: 'SETTING_WAREHOUSE.UPDATE',
  },
  SETTING_UOM: {
    VIEW: 'SETTING_UOM.VIEW',
    CREATE: 'SETTING_UOM.CREATE',
    UPDATE: 'SETTING_UOM.UPDATE',
  },
  SETTING_CATEGORY: {
    VIEW: 'SETTING_CATEGORY.VIEW',
    CREATE: 'SETTING_CATEGORY.CREATE',
    UPDATE: 'SETTING_CATEGORY.UPDATE',
  },
  SETTING_PRODUCT: {
    VIEW: 'SETTING_PRODUCT.VIEW',
    CREATE: 'SETTING_PRODUCT.CREATE',
    UPDATE: 'SETTING_PRODUCT.UPDATE',
  },
} as const;

export function checkPermission(code: string): boolean {
  const codes = useAccountStore.getState().permissionCodes ?? [];
  return codes.includes(code);
}
