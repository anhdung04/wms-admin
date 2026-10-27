import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { WarehouseStatusType, WarehouseType } from '../warehouse/types';

export interface CreateZoneReq {
  name: string;
  code: string;
  description?: string;
  warehouseId: string;
  status?: WarehouseStatusType;
}

export interface UpdateZoneReq extends Partial<CreateZoneReq> {
  id: string;
}

export interface ListZoneReq extends IPageRequest {
  warehouseId?: string;
  search?: string;
  status?: WarehouseStatusType;
}

export interface ZoneType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  description?: string | null;
  warehouseId: string;
  status: WarehouseStatusType;
  warehouse?: WarehouseType;
  version?: number;
}
