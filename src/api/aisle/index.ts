import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { WarehouseStatus } from '../warehouse/types';
import type { AisleType, CreateAisleReq, ListAisleReq, UpdateAisleReq } from './types';

export * from './types';

const BASE = 'api/client/aisles';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class AisleApi {
  list = (params: ListAisleReq) =>
    rootApiConnector
      .get<IPageResponse<AisleType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<AisleType>>;

  create = (body: CreateAisleReq) =>
    rootApiConnector
      .post<AisleType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<AisleType>;

  detail = (id: string) =>
    rootApiConnector
      .get<AisleType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<AisleType>;

  update = ({ id, ...body }: UpdateAisleReq) =>
    rootApiConnector
      .patch<AisleType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<AisleType>;

  active = (id: string) =>
    rootApiConnector
      .post<AisleType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<AisleType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<AisleType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<AisleType>;

  getOptions = async (zoneId?: string) => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: WarehouseStatus.ACTIVE,
      zoneId,
    });
    return res.data ?? [];
  };
}

export const aisleApi = new AisleApi();
