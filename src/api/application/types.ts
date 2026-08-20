import { NSApplication } from '~/common/enums';
import { IPageRequest } from '../@common';

export interface IApplicationListReq extends IPageRequest {
  keyword?: string;
  status?: NSApplication.EStatus;
}

export interface IApplicationListRegisteredReq {
  keyword?: string;
}

export interface IApplication {
  id: string;
  code: string;
  name: string;
  description: string;
  registerStatus: NSApplication.ERegisterStatus;
}

export interface RegisterApplicationReq {
  code: string;
}
export class ListAccountRegisteredByApplicationReq {
  applicationId: string;
}
