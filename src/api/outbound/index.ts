import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  AllocateOutboundReq,
  ConfirmPickReq,
  CreateOutboundReq,
  InventoryAllocationType,
  ListOutboundReq,
  OutboundType,
  PackOutboundReq,
  ReverseShipContainerReq,
  ShipOutboundReq,
} from './types';

export * from './types';

const BASE = 'api/client/outbound';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  ALLOCATIONS: (id: string) => `${BASE}/${id}/allocations`,
  ALLOCATE: (id: string) => `${BASE}/${id}/allocate`,
  DEALLOCATE: (id: string) => `${BASE}/${id}/deallocate`,
  PICK: (id: string) => `${BASE}/${id}/pick`,
  PACK: (id: string) => `${BASE}/${id}/pack`,
  SHIP: (id: string) => `${BASE}/${id}/ship`,
  CANCEL: (id: string) => `${BASE}/${id}/cancel`,
  REVERSE_SHIP: (containerId: string) => `${BASE}/containers/${containerId}/reverse-ship`,
};

class OutboundApi {
  list = (params: ListOutboundReq) =>
    rootApiConnector
      .get<IPageResponse<OutboundType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<OutboundType>>;

  create = (body: CreateOutboundReq) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  detail = (id: string) =>
    rootApiConnector
      .get<OutboundType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  allocations = (id: string) =>
    rootApiConnector
      .get<InventoryAllocationType[]>(ENDPOINT.ALLOCATIONS(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InventoryAllocationType[]>;

  allocate = (id: string, body?: AllocateOutboundReq) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.ALLOCATE(id), body ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  deallocate = (id: string) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.DEALLOCATE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  pick = (id: string, body?: ConfirmPickReq) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.PICK(id), body ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  pack = (id: string, body?: PackOutboundReq) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.PACK(id), body ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  ship = (id: string, body?: ShipOutboundReq) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.SHIP(id), body ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  cancel = (id: string) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.CANCEL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;

  reverseShipContainer = (containerId: string, body?: ReverseShipContainerReq) =>
    rootApiConnector
      .post<OutboundType>(ENDPOINT.REVERSE_SHIP(containerId), body ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<OutboundType>;
}

export const outboundApi = new OutboundApi();
