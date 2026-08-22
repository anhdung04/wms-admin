import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { WarehouseStatus } from '../warehouse/types';
import type { CreateRackReq, ListRackReq, RackType, UpdateRackReq } from './types';

export * from './types';

const BASE = 'api/client/racks';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class RackApi {
  list = (params: ListRackReq) =>
    rootApiConnector
      .get<IPageResponse<RackType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<RackType>>;

  create = (body: CreateRackReq) =>
    rootApiConnector
      .post<RackType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<RackType>;

  detail = (id: string) =>
    rootApiConnector
      .get<RackType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<RackType>;

  update = ({ id, ...body }: UpdateRackReq) =>
    rootApiConnector
      .patch<RackType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<RackType>;

  active = (id: string) =>
    rootApiConnector
      .post<RackType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<RackType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<RackType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<RackType>;

  getOptions = async (aisleId?: string) => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: WarehouseStatus.ACTIVE,
      aisleId,
    });
    return res.data ?? [];
  };
}

export const rackApi = new RackApi();
