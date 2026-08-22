import type { IPageRequest, IPrimaryBaseEntity } from '../@common';

export const LocationStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type LocationStatusType = (typeof LocationStatus)[keyof typeof LocationStatus];

export const LocationTypeEnum = {
  STORAGE: 'STORAGE',
  STAGING: 'STAGING',
  DOCK: 'DOCK',
} as const;

export type LocationTypeEnumType = (typeof LocationTypeEnum)[keyof typeof LocationTypeEnum];

export interface CreateLocationReq {
  code: string;
  name: string;
  levelId: string;
  locationType?: LocationTypeEnumType;
  status?: LocationStatusType;
}

export interface UpdateLocationReq extends Partial<CreateLocationReq> {
  id: string;
}

export interface ListLocationReq extends IPageRequest {
  warehouseId?: string;
  levelId?: string;
  search?: string;
  status?: LocationStatusType;
  locationType?: LocationTypeEnumType;
}

export interface LocationType extends IPrimaryBaseEntity {
  tenantId: string;
  code: string;
  name: string;
  locationType: LocationTypeEnumType;
  status: LocationStatusType;
  levelId: string;
  warehouseId: string;
  version?: number;
}
