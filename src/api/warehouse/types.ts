import type { IPageRequest, IPrimaryBaseEntity } from '../@common';

export const WarehouseStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type WarehouseStatusType = (typeof WarehouseStatus)[keyof typeof WarehouseStatus];

export interface CreateWarehouseReq {
  name: string;
  code: string;
  locationAddress?: string;
  status?: WarehouseStatusType;
}

export interface UpdateWarehouseReq extends Partial<CreateWarehouseReq> {
  id: string;
}

export interface ListWarehouseReq extends IPageRequest {
  search?: string;
  status?: WarehouseStatusType;
}

export interface WarehouseType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  locationAddress?: string | null;
  status: WarehouseStatusType;
  version?: number;
}
