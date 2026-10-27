import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { WarehouseStatusType } from '../warehouse/types';
import type { ZoneType } from '../zone/types';

export interface CreateAisleReq {
  name: string;
  code: string;
  zoneId: string;
  status?: WarehouseStatusType;
}

export interface UpdateAisleReq extends Partial<CreateAisleReq> {
  id: string;
}

export interface ListAisleReq extends IPageRequest {
  zoneId?: string;
  search?: string;
  status?: WarehouseStatusType;
}

export interface AisleType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  zoneId: string;
  status: WarehouseStatusType;
  zone?: ZoneType;
  version?: number;
}
