import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { CatalogStatus } from '../uom/types';
import type { CreateCarrierReq, ListCarrierReq, CarrierType, UpdateCarrierReq } from './types';

export * from './types';

const BASE = 'api/client/carriers';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class CarrierApi {
  list = (params: ListCarrierReq) =>
    rootApiConnector
      .get<IPageResponse<CarrierType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<CarrierType>>;

  create = (body: CreateCarrierReq) =>
    rootApiConnector
      .post<CarrierType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CarrierType>;

  detail = (id: string) =>
    rootApiConnector
      .get<CarrierType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CarrierType>;

  update = ({ id, ...body }: UpdateCarrierReq) =>
    rootApiConnector
      .patch<CarrierType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CarrierType>;

  active = (id: string) =>
    rootApiConnector
      .post<CarrierType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CarrierType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<CarrierType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CarrierType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: CatalogStatus.ACTIVE,
    });
    return res.data ?? [];
  };
}

export const carrierApi = new CarrierApi();
