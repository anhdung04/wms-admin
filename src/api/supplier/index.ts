import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { CatalogStatus } from '../uom/types';
import type { CreateSupplierReq, ListSupplierReq, SupplierType, UpdateSupplierReq } from './types';

export * from './types';

const BASE = 'api/client/suppliers';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class SupplierApi {
  list = (params: ListSupplierReq) =>
    rootApiConnector
      .get<IPageResponse<SupplierType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<SupplierType>>;

  create = (body: CreateSupplierReq) =>
    rootApiConnector
      .post<SupplierType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<SupplierType>;

  detail = (id: string) =>
    rootApiConnector
      .get<SupplierType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<SupplierType>;

  update = ({ id, ...body }: UpdateSupplierReq) =>
    rootApiConnector
      .patch<SupplierType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<SupplierType>;

  active = (id: string) =>
    rootApiConnector
      .post<SupplierType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<SupplierType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<SupplierType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<SupplierType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: CatalogStatus.ACTIVE,
    });
    return res.data ?? [];
  };
}

export const supplierApi = new SupplierApi();
