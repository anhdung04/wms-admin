import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  CreateProductPackagingReq,
  ListProductPackagingReq,
  ProductPackagingType,
  UpdateProductPackagingReq,
} from './types';

export * from './types';

const BASE = 'api/client/product-packaging';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class ProductPackagingApi {
  list = (params: ListProductPackagingReq) =>
    rootApiConnector
      .get<IPageResponse<ProductPackagingType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<ProductPackagingType>>;

  create = (body: CreateProductPackagingReq) =>
    rootApiConnector
      .post<ProductPackagingType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductPackagingType>;

  detail = (id: string) =>
    rootApiConnector
      .get<ProductPackagingType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductPackagingType>;

  update = ({ id, ...body }: UpdateProductPackagingReq) =>
    rootApiConnector
      .patch<ProductPackagingType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductPackagingType>;

  active = (id: string) =>
    rootApiConnector
      .post<ProductPackagingType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductPackagingType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<ProductPackagingType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductPackagingType>;
}

export const productPackagingApi = new ProductPackagingApi();
