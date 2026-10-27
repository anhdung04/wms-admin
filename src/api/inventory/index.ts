import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  AdjustInventoryReq,
  HoldInventoryReq,
  InventoryTransactionType,
  InventoryType,
  ListInventoryReq,
  ListInventoryTransactionReq,
  MoveInventoryReq,
  ReleaseInventoryReq,
} from './types';

export * from './types';

const BASE = 'api/client/inventory';

const ENDPOINT = {
  LIST: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  ADJUST: `${BASE}/adjust`,
  MOVE: `${BASE}/move`,
  HOLD: `${BASE}/hold`,
  RELEASE: `${BASE}/release`,
};

class InventoryApi {
  list = (params: ListInventoryReq) =>
    rootApiConnector
      .get<IPageResponse<InventoryType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<InventoryType>>;

  detail = (id: string) =>
    rootApiConnector
      .get<InventoryType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InventoryType>;

  adjust = (body: AdjustInventoryReq) =>
    rootApiConnector
      .post<InventoryType>(ENDPOINT.ADJUST, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InventoryType>;

  move = (body: MoveInventoryReq) =>
    rootApiConnector
      .post<{ source: InventoryType; target: InventoryType }>(ENDPOINT.MOVE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<{ source: InventoryType; target: InventoryType }>;

  hold = (body: HoldInventoryReq) =>
    rootApiConnector
      .post<InventoryType>(ENDPOINT.HOLD, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InventoryType>;

  release = (body: ReleaseInventoryReq) =>
    rootApiConnector
      .post<InventoryType>(ENDPOINT.RELEASE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InventoryType>;

  exportExcel = (params?: Partial<ListInventoryReq>) =>
    rootApiConnector
      .post<{ fileUrl: string }>(`${BASE}/export-excel`, params ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<{ fileUrl: string }>;

  listTransactions = (params: ListInventoryTransactionReq) =>
    rootApiConnector
      .get<IPageResponse<InventoryTransactionType>>(`${BASE}/transactions`, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<InventoryTransactionType>>;
}

export const inventoryApi = new InventoryApi();
