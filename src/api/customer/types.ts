import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CatalogStatusType } from '../uom/types';

export interface CreateCustomerReq {
  name: string;
  code: string;
  contactInfo?: string;
  status?: CatalogStatusType;
  documents?: string[];
}

export interface UpdateCustomerReq extends Partial<CreateCustomerReq> {
  id: string;
}

export interface ListCustomerReq extends IPageRequest {
  search?: string;
  status?: CatalogStatusType;
}

export interface CustomerType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  contactInfo?: string | null;
  status: CatalogStatusType;
  documents?: string[];
  version?: number;
}
