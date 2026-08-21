import { useAccountStore } from '~/store';

/** Permission codes aligned with wms_api PERMISSION_CODES */
export const PERMISSION_CODES = {
  SETTING_WAREHOUSE: {
    VIEW: 'SETTING_WAREHOUSE.VIEW',
    CREATE: 'SETTING_WAREHOUSE.CREATE',
    UPDATE: 'SETTING_WAREHOUSE.UPDATE',
  },
} as const;

export function checkPermission(code: string): boolean {
  const codes = useAccountStore.getState().permissionCodes ?? [];
  return codes.includes(code);
}
