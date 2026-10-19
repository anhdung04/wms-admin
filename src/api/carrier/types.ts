import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CatalogStatusType } from '../uom/types';

export interface CreateCarrierReq {
  name: string;
  code: string;
  contactInfo?: string;
  status?: CatalogStatusType;
  documents?: string[];
}

export interface UpdateCarrierReq extends Partial<CreateCarrierReq> {
  id: string;
}

export interface ListCarrierReq extends IPageRequest {
  search?: string;
  status?: CatalogStatusType;
}

export interface CarrierType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  contactInfo?: string | null;
  status: CatalogStatusType;
  documents?: string[];
  version?: number;
}
