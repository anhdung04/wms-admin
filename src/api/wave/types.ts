import type { IPageRequest, IPrimaryBaseEntity } from '../@common';
import type { OutboundType } from '../outbound/types';
import type { WarehouseType } from '../warehouse/types';

export const WaveStatus = {
  CREATED: 'CREATED',
  RELEASED: 'RELEASED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type WaveStatusType = (typeof WaveStatus)[keyof typeof WaveStatus];

export const PickTaskStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  SHORT_PICKED: 'SHORT_PICKED',
  CANCELLED: 'CANCELLED',
} as const;

export type PickTaskStatusType = (typeof PickTaskStatus)[keyof typeof PickTaskStatus];

export interface PickTaskType extends IPrimaryBaseEntity {
  outboundId: string;
  allocationId: string;
  waveId?: string | null;
  assigneeMemberId?: string | null;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  status: PickTaskStatusType;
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
  outbound?: OutboundType;
  allocation?: {
    id: string;
    inventory?: {
      id: string;
      product?: {
        id: string;
        sku: string;
        name: string;
      };
      batchNumber?: string | null;
      expiryDate?: string | null;
    };
  };
  assignee?: {
    id: string;
    username?: string;
    fullName?: string;
    name?: string;
    email?: string;
  } | null;
}

export interface WaveType extends IPrimaryBaseEntity {
  code: string;
  warehouseId: string;
  status: WaveStatusType;
  note?: string | null;
  releasedAt?: string | null;
  completedAt?: string | null;
  warehouse?: WarehouseType;
  outbounds?: OutboundType[];
  tasks?: PickTaskType[];
  outboundCount?: number;
  taskCount?: number;
  totalQuantity?: number;
  completedQuantity?: number;
  progressPercent?: number;
}

export interface ListWaveReq extends IPageRequest {
  warehouseId?: string;
  status?: WaveStatusType;
}

export interface CreateWaveReq {
  warehouseId: string;
  outboundIds: string[];
  note?: string;
}

export interface AssignWaveTasksReq {
  memberId: string;
  pickTaskIds?: string[];
}
