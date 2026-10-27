import type { IPageRequest } from '../@common';
import type { LocationType } from '../location/types';
import type { ProductType } from '../product/types';
import type { WarehouseType } from '../warehouse/types';

export const CycleCountSessionStatus = {
  DRAFT: 'DRAFT',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type CycleCountSessionStatusType =
  (typeof CycleCountSessionStatus)[keyof typeof CycleCountSessionStatus];

export const CycleCountDetailStatus = {
  PENDING: 'PENDING',
  COUNTED: 'COUNTED',
  VARIANCE: 'VARIANCE',
} as const;

export type CycleCountDetailStatusType =
  (typeof CycleCountDetailStatus)[keyof typeof CycleCountDetailStatus];

export interface CycleCountDetailType {
  id: string;
  sessionId: string;
  inventoryId?: string | null;
  locationId: string;
  productId: string;
  lpnId?: string | null;
  batchNumber?: string | null;
  expiryDate?: string | null;
  systemQuantity: number;
  countedQuantity: number;
  varianceQuantity?: number | null;
  status: CycleCountDetailStatusType;
  countedAt?: string | null;
  notes?: string | null;
  location?: LocationType;
  product?: ProductType;
}

export interface CycleCountSessionType {
  id: string;
  warehouseId: string;
  code: string;
  name: string;
  status: CycleCountSessionStatusType;
  startedAt?: string | null;
  completedAt?: string | null;
  notes?: string | null;
  createdDate: string;
  updatedDate: string;
  warehouse?: WarehouseType;
  details?: CycleCountDetailType[];
}

export interface ListCycleCountReq extends IPageRequest {
  warehouseId?: string;
  status?: string;
}

export interface CreateCycleCountSessionReq {
  warehouseId: string;
  name: string;
  code?: string;
  notes?: string;
}

export interface AddCycleCountLineReq {
  inventoryId?: string;
  locationId?: string;
  productId?: string;
  lpnId?: string;
  batchNumber?: string;
  expiryDate?: string;
}

export interface SubmitCycleCountLineReq {
  detailId: string;
  countedQuantity: number;
  notes?: string;
}

export interface CompleteCycleCountReq {
  forceCompleteWithPending?: boolean;
}
