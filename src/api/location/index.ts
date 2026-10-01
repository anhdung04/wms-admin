import { apiHelper } from '~/common/helpers/api.helper';
import { http } from '~/common/helpers/http.helper';
import { BaseApi } from '../base-api';
import type {
  CreateLocationReq,
  ListLocationReq,
  LocationType,
  UpdateLocationReq,
} from './types';
import { LocationStatus } from './types';

const ENDPOINT = {
  LIST: '/api/v1/locations',
  CREATE: '/api/v1/locations',
  DETAIL: (id: string) => `/api/v1/locations/${id}`,
  UPDATE: (id: string) => `/api/v1/locations/${id}`,
  ACTIVE: (id: string) => `/api/v1/locations/${id}/active`,
  INACTIVE: (id: string) => `/api/v1/locations/${id}/inactive`,
};

class LocationApi extends BaseApi {
  list = async (params: ListLocationReq) => {
    return this.paginate<LocationType>(ENDPOINT.LIST, params);
  };

  create = async (body: CreateLocationReq) => {
    return http
      .post<LocationType>(ENDPOINT.CREATE, apiHelper.pipeCamelCaseToSnakeCase(body))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;
  };

  detail = async (id: string) => {
    return http
      .get<LocationType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;
  };

  update = async (id: string, body: UpdateLocationReq) => {
    return http
      .put<LocationType>(ENDPOINT.UPDATE(id), apiHelper.pipeCamelCaseToSnakeCase(body))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;
  };

  active = async (id: string) => {
    return http
      .post<LocationType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;
  };

  inactive = async (id: string) => {
    return http
      .post<LocationType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<LocationType>;
  };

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
