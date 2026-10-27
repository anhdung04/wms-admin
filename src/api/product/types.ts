import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { CategoryType } from '../category/types';
import type { CatalogStatusType, UomType } from '../uom/types';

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
  baseUom?: UomType;
  category?: CategoryType;
  version?: number;
}

export type ImportRowStatus = 'valid' | 'error';
export type ImportRowAction = 'create' | 'update';

export interface ImportRowError {
  field: string;
  value: unknown;
  message: string;
}

export interface ImportProductRow {
  sku: string;
  name: string;
  category_code?: string;
  base_uom_abbreviation: string;
  barcode?: string;
  lot_management?: unknown;
  expiry_management?: unknown;
  serial_tracking?: unknown;
  storage_condition?: string;
  description?: string;
}

export interface ImportRowResult {
  rowIndex: number;
  status: ImportRowStatus;
  action?: ImportRowAction;
  data: Partial<ImportProductRow>;
  errors: ImportRowError[];
}

export interface ImportPreviewResult {
  summary: {
    total: number;
    willCreate: number;
    willUpdate: number;
    errors: number;
  };
  rows: ImportRowResult[];
}

export interface ConfirmImportPayload {
  file: File;
  conflictStrategy: 'SKIP' | 'OVERWRITE';
  importValidOnly: boolean;
}

export interface ImportSummaryResult {
  imported: number;
  skipped: number;
  errors: number;
}
