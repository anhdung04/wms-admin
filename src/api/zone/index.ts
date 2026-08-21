import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { WarehouseStatus } from '../warehouse/types';
import type { CreateZoneReq, ListZoneReq, UpdateZoneReq, ZoneType } from './types';

export * from './types';

const BASE = 'api/client/zones';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class ZoneApi {
  list = (params: ListZoneReq) =>
    rootApiConnector
      .get<IPageResponse<ZoneType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<ZoneType>>;

  create = (body: CreateZoneReq) =>
    rootApiConnector
      .post<ZoneType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ZoneType>;

  detail = (id: string) =>
    rootApiConnector
      .get<ZoneType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ZoneType>;

  update = ({ id, ...body }: UpdateZoneReq) =>
    rootApiConnector
      .patch<ZoneType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ZoneType>;

  active = (id: string) =>
    rootApiConnector
      .post<ZoneType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ZoneType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<ZoneType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ZoneType>;

  getOptions = async (warehouseId?: string) => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: WarehouseStatus.ACTIVE,
      warehouseId,
    });
    return res.data ?? [];
  };
}

export const zoneApi = new ZoneApi();
