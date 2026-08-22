import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { CatalogStatus } from '../uom/types';
import type { CategoryType, CreateCategoryReq, ListCategoryReq, UpdateCategoryReq } from './types';

export * from './types';

const BASE = 'api/client/categories';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class CategoryApi {
  list = (params: ListCategoryReq) =>
    rootApiConnector
      .get<IPageResponse<CategoryType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<CategoryType>>;

  create = (body: CreateCategoryReq) =>
    rootApiConnector
      .post<CategoryType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CategoryType>;

  detail = (id: string) =>
    rootApiConnector
      .get<CategoryType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CategoryType>;

  update = ({ id, ...body }: UpdateCategoryReq) =>
    rootApiConnector
      .patch<CategoryType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CategoryType>;

  active = (id: string) =>
    rootApiConnector
      .post<CategoryType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CategoryType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<CategoryType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CategoryType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: CatalogStatus.ACTIVE,
    });
    return res.data ?? [];
  };
}

export const categoryApi = new CategoryApi();
