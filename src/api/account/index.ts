import { rootApiConnector } from '~/connectors';
import { IPageResponse } from '../@common';
import { IAccount, IAccountCreateReq, IAccountListReq, IChangePasswordByAccountReq } from './types';
import { IApplication } from '../application/types';

const ENDPOINT = {
  LIST: 'api/accounts/list',
  CREATE: 'api/accounts/create',
  CHANGE_PASSWORD: 'api/accounts/change-password',
  LOCK: 'api/accounts/lock',
  UNLOCK: 'api/accounts/unlock',
  LIST_REGISTERED_APP_BY_ACCOUNT: 'api/accounts/list-registered-app-by-account',
  REGISTER_APP_BY_ACCOUNT: 'api/accounts/register-app-by-account',
};

class AccountApi {
  list = (params: IAccountListReq) => {
    return rootApiConnector.post<IPageResponse<IAccount>>(ENDPOINT.LIST, params);
  };

  create = (account: IAccountCreateReq) => {
    return rootApiConnector.post<IAccount>(ENDPOINT.CREATE, account);
  };

  changePassword = (body: IChangePasswordByAccountReq) => {
    return rootApiConnector.post<IAccount>(ENDPOINT.CHANGE_PASSWORD, body);
  };

  lock = (body: { id: string }) => {
    return rootApiConnector.post<IAccount>(ENDPOINT.LOCK, body);
  };

  unlock = (body: { id: string }) => {
    return rootApiConnector.post<IAccount>(ENDPOINT.UNLOCK, body);
  };

  listRegisteredAppByAccount = (body: { accountId: string }) => {
    return rootApiConnector.post<IApplication[]>(ENDPOINT.LIST_REGISTERED_APP_BY_ACCOUNT, body);
  };

  registerAppByAccount = (body: { accountId: string; appCodes: string[] }) => {
    return rootApiConnector.post<IApplication[]>(ENDPOINT.REGISTER_APP_BY_ACCOUNT, body);
  };
}
export const accountApi = new AccountApi();
