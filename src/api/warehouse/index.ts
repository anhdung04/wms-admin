import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  CreateWarehouseReq,
  ListWarehouseReq,
  UpdateWarehouseReq,
  WarehouseType,
} from './types';
import { WarehouseStatus } from './types';

export * from './types';

const BASE = 'api/client/warehouses';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class WarehouseApi {
  list = (params: ListWarehouseReq) =>
    rootApiConnector
      .get<IPageResponse<WarehouseType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<WarehouseType>>;

  create = (body: CreateWarehouseReq) =>
    rootApiConnector
      .post<WarehouseType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WarehouseType>;

  detail = (id: string) =>
    rootApiConnector
      .get<WarehouseType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WarehouseType>;

  update = ({ id, ...body }: UpdateWarehouseReq) =>
    rootApiConnector
      .patch<WarehouseType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WarehouseType>;

  active = (id: string) =>
    rootApiConnector
      .post<WarehouseType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WarehouseType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<WarehouseType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WarehouseType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: WarehouseStatus.ACTIVE,
    });
    return res.data ?? [];
  };
}

export const warehouseApi = new WarehouseApi();
