import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  ConfirmPutawayReq,
  CreateInboundReq,
  InboundType,
  ListInboundReq,
  QcInboundReq,
  ReceiveInboundLineReq,
  SuggestPutawayRes,
  UpdateInboundReq,
} from './types';

export * from './types';

const BASE = 'api/client/inbound';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  UPDATE: (id: string) => `${BASE}/${id}`,
  DETAIL: (id: string) => `${BASE}/${id}`,
  START_RECEIVING: (id: string) => `${BASE}/${id}/start-receiving`,
  RECEIVE_LINE: (id: string) => `${BASE}/${id}/receive-line`,
  QC: (id: string) => `${BASE}/${id}/qc`,
  SUGGEST_PUTAWAY: (id: string) => `${BASE}/${id}/putaway/suggest`,
  CONFIRM_PUTAWAY: (id: string) => `${BASE}/${id}/putaway`,
  COMPLETE: (id: string) => `${BASE}/${id}/complete`,
  CANCEL: (id: string) => `${BASE}/${id}/cancel`,
};

class InboundApi {
  list = (params: ListInboundReq) =>
    rootApiConnector
      .get<IPageResponse<InboundType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<InboundType>>;

  create = (body: CreateInboundReq) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  update = (id: string, body: UpdateInboundReq) =>
    rootApiConnector
      .patch<InboundType>(ENDPOINT.UPDATE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  detail = (id: string) =>
    rootApiConnector
      .get<InboundType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  startReceiving = (id: string) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.START_RECEIVING(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  receiveLine = (id: string, body: ReceiveInboundLineReq) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.RECEIVE_LINE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  qc = (id: string, body: QcInboundReq) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.QC(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  suggestPutaway = (id: string, lpnId: string) =>
    rootApiConnector
      .get<SuggestPutawayRes>(ENDPOINT.SUGGEST_PUTAWAY(id), { lpnId })
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<SuggestPutawayRes>;

  confirmPutaway = (id: string, body: ConfirmPutawayReq) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.CONFIRM_PUTAWAY(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  complete = (id: string) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.COMPLETE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;

  cancel = (id: string) =>
    rootApiConnector
      .post<InboundType>(ENDPOINT.CANCEL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<InboundType>;
}

export const inboundApi = new InboundApi();
