import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { RackType } from '../rack/types';
import type { WarehouseStatusType } from '../warehouse/types';

export interface CreateLevelReq {
  name: string;
  code: string;
  rackId: string;
  status?: WarehouseStatusType;
}

export interface UpdateLevelReq extends Partial<CreateLevelReq> {
  id: string;
}

export interface ListLevelReq extends IPageRequest {
  rackId?: string;
  search?: string;
  status?: WarehouseStatusType;
}

export interface LevelType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  rackId: string;
  status: WarehouseStatusType;
  rack?: RackType;
  version?: number;
}
