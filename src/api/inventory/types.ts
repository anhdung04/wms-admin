import type { IPageRequest, IPrimaryBaseEntity } from '../@common';

export const InventoryStatus = {
  GOOD: 'GOOD',
  QA_HOLD: 'QA_HOLD',
  DAMAGED: 'DAMAGED',
} as const;

export type InventoryStatusType = (typeof InventoryStatus)[keyof typeof InventoryStatus];

export interface ListInventoryReq extends IPageRequest {
  warehouseId?: string;
  productId?: string;
  locationId?: string;
  inventoryStatus?: InventoryStatusType;
}

export interface AdjustInventoryReq {
  inventoryId?: string;
  productId?: string;
  locationId?: string;
  lpnId?: string;
  inventoryStatus?: InventoryStatusType;
  batchNumber?: string;
  expiryDate?: string;
  delta: number;
  notes?: string;
}

export interface MoveInventoryReq {
  inventoryId: string;
  toLocationId: string;
  quantity: number;
  notes?: string;
}

export interface HoldInventoryReq {
  inventoryId: string;
  targetStatus?: typeof InventoryStatus.QA_HOLD | typeof InventoryStatus.DAMAGED;
  reason?: string;
}

export interface ReleaseInventoryReq {
  inventoryId: string;
  notes?: string;
}

export interface InventoryType extends IPrimaryBaseEntity {
  tenantId: string;
  warehouseId: string;
  productId: string;
  locationId: string;
  lpnId?: string | null;
  containerId?: string | null;
  quantity: number;
  inventoryStatus: InventoryStatusType;
  batchNumber?: string | null;
  expiryDate?: string | null;
  version?: number;
  product?: {
    id: string;
    sku: string;
    name: string;
  };
  location?: {
    id: string;
    code: string;
    name: string;
  };
  warehouse?: {
    id: string;
    code: string;
    name: string;
  };
  lpn?: {
    id: string;
    lpnNumber: string;
  };
}

export interface ListInventoryTransactionReq extends IPageRequest {
  warehouseId?: string;
  productId?: string;
  transactionType?: string;
  referenceType?: string;
}

export interface InventoryTransactionType extends IPrimaryBaseEntity {
  tenantId: string;
  warehouseId: string;
  productId: string;
  inventoryId?: string | null;
  lpnId?: string | null;
  transactionType: string;
  quantity: number;
  fromLocationId?: string | null;
  toLocationId?: string | null;
  notes?: string | null;
  beforeQty?: number | null;
  afterQty?: number | null;
  referenceType?: string | null;
  referenceId?: string | null;
  warehouse?: {
    id: string;
    code: string;
    name: string;
  };
  product?: {
    id: string;
    sku: string;
    name: string;
    baseUom?: {
      name: string;
      abbreviation: string;
    };
  };
  fromLocation?: {
    id: string;
    code: string;
    name: string;
  };
  toLocation?: {
    id: string;
    code: string;
    name: string;
  };
  lpn?: {
    id: string;
    lpnNumber: string;
  };
}
