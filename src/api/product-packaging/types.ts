import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CatalogStatusType } from '../uom/types';

export interface CreateProductPackagingReq {
  productId: string;
  uomId: string;
  unitsInBaseUom: number;
  barcode?: string;
  status?: CatalogStatusType;
}

export interface UpdateProductPackagingReq extends Partial<CreateProductPackagingReq> {
  id: string;
}

export interface ListProductPackagingReq extends IPageRequest {
  productId?: string;
  status?: CatalogStatusType;
}

export interface ProductPackagingType extends IPrimaryBaseEntity {
  tenantId: string;
  productId: string;
  uomId: string;
  unitsInBaseUom: number;
  barcode?: string | null;
  status: CatalogStatusType;
  version?: number;
  product?: {
    id: string;
    sku: string;
    name: string;
  };
  uom?: {
    id: string;
    name: string;
    abbreviation: string;
  };
}
