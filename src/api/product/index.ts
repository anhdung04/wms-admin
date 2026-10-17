import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import { CatalogStatus } from '../uom/types';
import type {
  ConfirmImportPayload,
  CreateProductReq,
  ImportPreviewResult,
  ImportSummaryResult,
  ListProductReq,
  ProductType,
  UpdateProductReq,
} from './types';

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

  downloadImportTemplate = () =>
    rootApiConnector.get<Blob>(`${BASE}/import/template`, undefined, {
      responseType: 'blob',
    } as any);

  previewImport = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return rootApiConnector.post<ImportPreviewResult>(`${BASE}/import/preview`, formData);
  };

  confirmImport = (payload: ConfirmImportPayload) => {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('conflictStrategy', payload.conflictStrategy);
    formData.append('importValidOnly', String(payload.importValidOnly));
    return rootApiConnector.post<ImportSummaryResult>(`${BASE}/import/confirm`, formData);
  };
}

export const productApi = new ProductApi();
