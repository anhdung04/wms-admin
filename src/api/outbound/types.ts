import type { IPageRequest, IPrimaryBaseEntity } from '../@common';

export const OutboundStatus = {
  PENDING: 'PENDING',
  ALLOCATED: 'ALLOCATED',
  PARTIALLY_ALLOCATED: 'PARTIALLY_ALLOCATED',
  BACKORDER: 'BACKORDER',
  PICKED: 'PICKED',
  PACKED: 'PACKED',
  SHIPPED: 'SHIPPED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OutboundStatusType = (typeof OutboundStatus)[keyof typeof OutboundStatus];

export const AllocationLogic = {
  FIFO: 'FIFO',
  FEFO: 'FEFO',
} as const;

export type AllocationLogicType = (typeof AllocationLogic)[keyof typeof AllocationLogic];

export const ShortPickAction = {
  REALLOCATE: 'REALLOCATE',
  BACKORDER: 'BACKORDER',
} as const;

export type ShortPickActionType = (typeof ShortPickAction)[keyof typeof ShortPickAction];

export const AllocationStatus = {
  ALLOCATED: 'ALLOCATED',
  PICKED: 'PICKED',
  SHIPPED: 'SHIPPED',
  DEALLOCATED: 'DEALLOCATED',
} as const;

export type AllocationStatusType = (typeof AllocationStatus)[keyof typeof AllocationStatus];

export interface InventoryAllocationType extends IPrimaryBaseEntity {
  outboundId: string;
  outboundItemId: string;
  inventoryId: string;
  locationId: string;
  lpnId?: string | null;
  quantity: number;
  status: AllocationStatusType;
  location?: {
    id: string;
    code: string;
    name: string;
  };
  inventory?: {
    id: string;
    batchNumber?: string | null;
    expiryDate?: string | null;
    product?: {
      id: string;
      sku: string;
      name: string;
    };
  };
  outboundItem?: OutboundItemType;
  lpn?: {
    id: string;
    code: string;
  };
}

export interface OutboundItemType extends IPrimaryBaseEntity {
  outboundId: string;
  productId: string;
  uomId: string;
  requestedQuantity: number;
  allocatedQuantity: number;
  pickedQuantity: number;
  shippedQuantity: number;
  backorderQuantity: number;
  product?: {
    id: string;
    sku: string;
    name: string;
  };
  uom?: {
    id: string;
    name: string;
    abbreviation?: string;
  };
}

export interface OutboundType extends IPrimaryBaseEntity {
  referenceNumber: string;
  warehouseId: string;
  customerId?: string | null;
  status: OutboundStatusType;
  requestedShipDate?: string | null;
  shippedDate?: string | null;
  note?: string | null;
  waveId?: string | null;
  wave?: {
    id: string;
    code: string;
    status?: string;
  } | null;
  warehouse?: {
    id: string;
    code: string;
    name: string;
  };
  customer?: {
    id: string;
    code: string;
    name: string;
  } | null;
  items?: OutboundItemType[];
}

export interface ListOutboundReq extends IPageRequest {
  warehouseId?: string;
  status?: OutboundStatusType;
}

export interface CreateOutboundItemReq {
  productId: string;
  uomId: string;
  requestedQuantity: number;
}

export interface CreateOutboundReq {
  referenceNumber?: string;
  warehouseId: string;
  customerId?: string;
  requestedShipDate?: string;
  note?: string;
  items: CreateOutboundItemReq[];
}

export interface AllocateOutboundReq {
  strategy?: AllocationLogicType;
  allowPartial?: boolean;
}

export interface ConfirmPickReq {
  allocationId?: string;
  quantity?: number;
  onShort?: ShortPickActionType;
  stagingLocationId?: string;
}

export interface PackOutboundItemReq {
  outboundItemId: string;
  quantity: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface PackOutboundReq {
  packageCount?: number;
  items?: PackOutboundItemReq[];
}

export interface ShipOutboundReq {
  carrierId?: string;
  trackingNumber?: string;
  containerIds?: string[];
}

export interface ReverseShipContainerReq {
  returnLocationId?: string;
  reason?: string;
}
