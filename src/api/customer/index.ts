import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { CatalogStatus } from '../uom/types';
import type { CreateCustomerReq, ListCustomerReq, CustomerType, UpdateCustomerReq } from './types';

export * from './types';

const BASE = 'api/client/customers';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class CustomerApi {
  list = (params: ListCustomerReq) =>
    rootApiConnector
      .get<IPageResponse<CustomerType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<CustomerType>>;

  create = (body: CreateCustomerReq) =>
    rootApiConnector
      .post<CustomerType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CustomerType>;

  detail = (id: string) =>
    rootApiConnector
      .get<CustomerType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CustomerType>;

  update = ({ id, ...body }: UpdateCustomerReq) =>
    rootApiConnector
      .patch<CustomerType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CustomerType>;

  active = (id: string) =>
    rootApiConnector
      .post<CustomerType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CustomerType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<CustomerType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CustomerType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: CatalogStatus.ACTIVE,
    });
    return res.data ?? [];
  };
}

export const customerApi = new CustomerApi();
