import { NSAccount } from '~/common/enums';
import { IPageRequest, IPrimaryBaseEntity } from '../@common';
import { IApplication } from '../application/types';

export interface IAccount extends IPrimaryBaseEntity {
  tenantId: string;
  username: string;
  password: string;
  type?: NSAccount.EType;
  fullName: string;
  avatar?: string;
  status?: NSAccount.EStatus;
  applications?: IApplication[];
}

export interface IAccountListReq extends IPageRequest {
  keyword?: string;
}

export interface IAccountCreateReq {
  username: string;
  password: string;
  fullName: string;
  avatar?: string;
}

export interface IChangePasswordByAccountReq {
  id: string;
  password: string;
}
