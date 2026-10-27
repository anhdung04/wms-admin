import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CatalogStatusType } from '../uom/types';

export interface CreateCategoryReq {
  name: string;
  code: string;
  parentId?: string;
  status?: CatalogStatusType;
}

export interface UpdateCategoryReq extends Partial<CreateCategoryReq> {
  id: string;
}

export interface ListCategoryReq extends IPageRequest {
  search?: string;
  status?: CatalogStatusType;
  parentId?: string;
}

export interface CategoryType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  code: string;
  status: CatalogStatusType;
  parentId?: string | null;
  parent?: CategoryType | null;
  version?: number;
}
