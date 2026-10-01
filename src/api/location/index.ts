import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  CreateLocationReq,
  ListLocationReq,
  LocationType,
  UpdateLocationReq,
} from './types';
import { LocationStatus } from './types';

export * from './types';

const BASE = 'api/client/locations';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class LocationApi {
  list = (params: ListLocationReq) =>
    rootApiConnector
      .get<IPageResponse<LocationType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<LocationType>>;

  create = (body: CreateLocationReq) =>
    rootApiConnector
      .post<LocationType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;

  detail = (id: string) =>
    rootApiConnector
      .get<LocationType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;

  update = ({ id, ...body }: UpdateLocationReq) =>
    rootApiConnector
      .patch<LocationType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;

  active = (id: string) =>
    rootApiConnector
      .post<LocationType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<LocationType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;

  getOptions = async (params?: {
    levelId?: string;
    warehouseId?: string;
    locationType?: ListLocationReq['locationType'];
  }) => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: LocationStatus.ACTIVE,
      levelId: params?.levelId,
      warehouseId: params?.warehouseId,
      locationType: params?.locationType,
    });
    return res.data ?? [];
  };
}

export const locationApi = new LocationApi();
