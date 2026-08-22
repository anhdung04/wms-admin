import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { WarehouseStatus } from '../warehouse/types';
import type { CreateLevelReq, LevelType, ListLevelReq, UpdateLevelReq } from './types';

export * from './types';

const BASE = 'api/client/levels';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class LevelApi {
  list = (params: ListLevelReq) =>
    rootApiConnector
      .get<IPageResponse<LevelType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<LevelType>>;

  create = (body: CreateLevelReq) =>
    rootApiConnector
      .post<LevelType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LevelType>;

  detail = (id: string) =>
    rootApiConnector
      .get<LevelType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LevelType>;

  update = ({ id, ...body }: UpdateLevelReq) =>
    rootApiConnector
      .patch<LevelType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LevelType>;

  active = (id: string) =>
    rootApiConnector
      .post<LevelType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LevelType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<LevelType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LevelType>;

  getOptions = async (rackId?: string) => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: WarehouseStatus.ACTIVE,
      rackId,
    });
    return res.data ?? [];
  };
}

export const levelApi = new LevelApi();
