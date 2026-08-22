import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type { CreateUomReq, ListUomReq, UomType, UpdateUomReq } from './types';
import { CatalogStatus } from './types';

export * from './types';

const BASE = 'api/client/uoms';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class UomApi {
  list = (params: ListUomReq) =>
    rootApiConnector
      .get<IPageResponse<UomType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<UomType>>;

  create = (body: CreateUomReq) =>
    rootApiConnector
      .post<UomType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<UomType>;

  detail = (id: string) =>
    rootApiConnector
      .get<UomType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<UomType>;

  update = ({ id, ...body }: UpdateUomReq) =>
    rootApiConnector
      .patch<UomType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<UomType>;

  active = (id: string) =>
    rootApiConnector
      .post<UomType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<UomType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<UomType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<UomType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: CatalogStatus.ACTIVE,
    });
    return res.data ?? [];
  };
}

export const uomApi = new UomApi();
