import type { IPageRequest, IPrimaryBaseEntity } from '../@common';

export const CatalogStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type CatalogStatusType = (typeof CatalogStatus)[keyof typeof CatalogStatus];

export interface CreateUomReq {
  name: string;
  abbreviation: string;
  status?: CatalogStatusType;
}

export interface UpdateUomReq extends Partial<CreateUomReq> {
  id: string;
}

export interface ListUomReq extends IPageRequest {
  search?: string;
  status?: CatalogStatusType;
}

export interface UomType extends IPrimaryBaseEntity {
  tenantId: string;
  name: string;
  abbreviation: string;
  status: CatalogStatusType;
  version?: number;
}
