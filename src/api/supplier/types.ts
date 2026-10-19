import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CatalogStatusType } from '../uom/types';

export interface CreateSupplierReq {
  name: string;
  code: string;
  contactInfo?: string;
  status?: CatalogStatusType;
  documents?: string[];
}

export interface UpdateSupplierReq extends Partial<CreateSupplierReq> {
  id: string;
}

export interface ListSupplierReq extends IPageRequest {
  search?: string;
  status?: CatalogStatusType;
}

export interface SupplierType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  contactInfo?: string | null;
  status: CatalogStatusType;
  documents?: string[];
  version?: number;
}
