import { rootApiConnector } from '~/connectors';
import { IPageResponse } from '../@common';
import { IAccount } from '../account/types';
import {
  IApplication,
  IApplicationListRegisteredReq,
  IApplicationListReq,
  ListAccountRegisteredByApplicationReq,
  RegisterApplicationReq,
} from './types';

const ENDPOINT = {
  LIST: 'api/applications/list',
  REGISTER: 'api/applications/register',
  LIST_REGISTERED: 'api/applications/list-registered',
  UNREGISTER: 'api/applications/unregister',
  LIST_ACCOUNT: 'api/applications/list-account-registered-by-application',
};

class ApplicationApi {
  list = (params: IApplicationListReq) => {
    return rootApiConnector.post<IPageResponse<IApplication>>(ENDPOINT.LIST, params);
  };

  register = (body: RegisterApplicationReq) => {
    return rootApiConnector.post<IApplication>(ENDPOINT.REGISTER, body);
  };

  listRegistered = (params: IApplicationListRegisteredReq) => {
    return rootApiConnector.post<IApplication[]>(ENDPOINT.LIST_REGISTERED, params);
  };

  unregister = (params: { code: string }) => {
    return rootApiConnector.post<IApplication>(ENDPOINT.UNREGISTER, params);
  };

  listAccountRegisteredByApplication = (body: ListAccountRegisteredByApplicationReq) => {
    return rootApiConnector.post<IAccount[]>(ENDPOINT.LIST_ACCOUNT, body);
  };
}
export const applicationApi = new ApplicationApi();
