import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CatalogStatusType } from '../uom/types';

export interface CreateProductReq {
  sku: string;
  name: string;
  baseUomId: string;
  categoryId?: string;
  description?: string;
  barcode?: string;
  lotManagement?: boolean;
  expiryManagement?: boolean;
  serialTracking?: boolean;
  storageCondition?: string;
  status?: CatalogStatusType;
}

export interface UpdateProductReq extends Partial<CreateProductReq> {
  id: string;
}

export interface ListProductReq extends IPageRequest {
  search?: string;
  status?: CatalogStatusType;
  categoryId?: string;
}

export interface ProductType extends IPrimaryBaseEntity {
  tenantId: string;
  sku: string;
  name: string;
  status: CatalogStatusType;
  description?: string | null;
  barcode?: string | null;
  lotManagement: boolean;
  expiryManagement: boolean;
  serialTracking: boolean;
  storageCondition?: string | null;
  baseUomId: string;
  categoryId?: string | null;
  version?: number;
}
