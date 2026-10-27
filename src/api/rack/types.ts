import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { AisleType } from '../aisle/types';
import type { WarehouseStatusType } from '../warehouse/types';

export interface CreateRackReq {
  name: string;
  code: string;
  aisleId: string;
  status?: WarehouseStatusType;
}

export interface UpdateRackReq extends Partial<CreateRackReq> {
  id: string;
}

export interface ListRackReq extends IPageRequest {
  aisleId?: string;
  search?: string;
  status?: WarehouseStatusType;
}

export interface RackType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  aisleId: string;
  status: WarehouseStatusType;
  aisle?: AisleType;
  version?: number;
}
