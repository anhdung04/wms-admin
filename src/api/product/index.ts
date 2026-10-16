import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { CatalogStatus } from '../uom/types';
import type { CreateProductReq, ListProductReq, ProductType, UpdateProductReq } from './types';

export * from './types';

const BASE = 'api/client/products';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  UPDATE: (id: string) => `${BASE}/${id}`,
  ACTIVE: (id: string) => `${BASE}/active/${id}`,
  INACTIVE: (id: string) => `${BASE}/inactive/${id}`,
};

class ProductApi {
  list = (params: ListProductReq) =>
    rootApiConnector
      .get<IPageResponse<ProductType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<ProductType>>;

  create = (body: CreateProductReq) =>
    rootApiConnector
      .post<ProductType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductType>;

  detail = (id: string) =>
    rootApiConnector
      .get<ProductType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductType>;

  update = ({ id, ...body }: UpdateProductReq) =>
    rootApiConnector
      .patch<ProductType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductType>;

  active = (id: string) =>
    rootApiConnector
      .post<ProductType>(ENDPOINT.ACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductType>;

  inactive = (id: string) =>
    rootApiConnector
      .post<ProductType>(ENDPOINT.INACTIVE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<ProductType>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: CatalogStatus.ACTIVE,
    });
    return res.data ?? [];
  };

  exportExcel = (params?: Partial<ListProductReq>) =>
    rootApiConnector
      .post<{ fileUrl: string }>(`${BASE}/export-excel`, params ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<{ fileUrl: string }>;
}

export const productApi = new ProductApi();
