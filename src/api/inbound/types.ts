import type { IPageRequest, IPrimaryBaseEntity } from '../@common';

export const InboundStatus = {
  PLANNED: 'PLANNED',
  RECEIVING: 'RECEIVING',
  RECEIVED: 'RECEIVED',
  PUTAWAY: 'PUTAWAY',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type InboundStatusType = (typeof InboundStatus)[keyof typeof InboundStatus];

export const QcResult = {
  PASS: 'PASS',
  FAIL: 'FAIL',
  DAMAGE: 'DAMAGE',
} as const;

export type QcResultType = (typeof QcResult)[keyof typeof QcResult];

export interface InboundItemType extends IPrimaryBaseEntity {
  inboundId: string;
  productId: string;
  uomId: string;
  plannedQuantity: number;
  receivedQuantity: number;
  batchNumber?: string | null;
  expiryDate?: string | null;
  discrepancyNote?: string | null;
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

export const PutawayTaskStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type PutawayTaskStatusType =
  (typeof PutawayTaskStatus)[keyof typeof PutawayTaskStatus];

export const QcStatus = {
  PENDING: 'PENDING',
  PASSED: 'PASSED',
  FAILED: 'FAILED',
  DAMAGED: 'DAMAGED',
} as const;

export type QcStatusType = (typeof QcStatus)[keyof typeof QcStatus];

export interface PutawayTaskType extends IPrimaryBaseEntity {
  inboundId: string;
  inboundItemId: string;
  lpnId: string;
  fromLocationId: string;
  toLocationId?: string | null;
  quantity: number;
  status: PutawayTaskStatusType;
  qcStatus: QcStatusType;
  qcNote?: string | null;
  lpn?: {
    id: string;
    lpnNumber: string;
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
  } | null;
  inboundItem?: {
    id: string;
    productId: string;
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
  };
}

export interface InboundType extends IPrimaryBaseEntity {
  referenceNumber: string;
  warehouseId: string;
  supplierId?: string | null;
  status: InboundStatusType;
  plannedArrivalDate?: string | null;
  receivedDate?: string | null;
  note?: string | null;
  warehouse?: {
    id: string;
    code: string;
    name: string;
  };
  supplier?: {
    id: string;
    code: string;
    name: string;
  } | null;
  items?: InboundItemType[];
  putawayTasks?: PutawayTaskType[];
}

export interface ListInboundReq extends IPageRequest {
  warehouseId?: string;
  status?: InboundStatusType;
}

export interface CreateInboundItemReq {
  productId: string;
  uomId: string;
  plannedQuantity: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface CreateInboundReq {
  referenceNumber?: string;
  warehouseId: string;
  supplierId?: string;
  plannedArrivalDate?: string;
  note?: string;
  items: CreateInboundItemReq[];
}

export interface UpdateInboundItemReq {
  id?: string;
  isDeleted?: boolean;
  productId?: string;
  uomId?: string;
  plannedQuantity?: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface UpdateInboundReq {
  referenceNumber?: string;
  warehouseId?: string;
  supplierId?: string;
  plannedArrivalDate?: string;
  note?: string;
  items: UpdateInboundItemReq[];
}

export interface ReceiveInboundLineReq {
  inboundItemId: string;
  quantity: number;
  lpnNumber?: string;
  stagingLocationId?: string;
  batchNumber?: string;
  expiryDate?: string;
  discrepancyNote?: string;
}

export interface QcInboundLineReq {
  result: QcResultType;
  quantity: number;
  note?: string;
}

export interface QcInboundReq {
  lpnId: string;
  result?: QcResultType;
  lines?: QcInboundLineReq[];
  note?: string;
}

export interface ConfirmPutawayReq {
  lpnId: string;
  toLocationId: string;
}

export interface PutawaySuggestionType {
  locationId: string;
  code: string;
  name: string;
  occupiedQuantity: number;
  sameProduct: boolean;
  reason: string;
}

export interface SuggestPutawayRes {
  lpnId: string;
  productId: string;
  qcStatus: string;
  suggestions: PutawaySuggestionType[];
}
