import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  AddCycleCountLineReq,
  CompleteCycleCountReq,
  CreateCycleCountSessionReq,
  CycleCountDetailType,
  CycleCountSessionType,
  ListCycleCountReq,
  SubmitCycleCountLineReq,
} from './types';

export * from './types';

const BASE = 'api/client/cycle-count';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  ADD_LINE: (id: string) => `${BASE}/${id}/lines`,
  START: (id: string) => `${BASE}/${id}/start`,
  SUBMIT_LINE: (id: string) => `${BASE}/${id}/submit-line`,
  COMPLETE: (id: string) => `${BASE}/${id}/complete`,
  CANCEL: (id: string) => `${BASE}/${id}/cancel`,
};

class CycleCountApi {
  list = (params: ListCycleCountReq) =>
    rootApiConnector
      .get<IPageResponse<CycleCountSessionType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<CycleCountSessionType>>;

  detail = (id: string) =>
    rootApiConnector
      .get<CycleCountSessionType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;

  create = (body: CreateCycleCountSessionReq) =>
    rootApiConnector
      .post<CycleCountSessionType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;

  addLine = (id: string, body: AddCycleCountLineReq) =>
    rootApiConnector
      .post<CycleCountSessionType>(ENDPOINT.ADD_LINE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;

  start = (id: string) =>
    rootApiConnector
      .post<CycleCountSessionType>(ENDPOINT.START(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;

  submitLine = (id: string, body: SubmitCycleCountLineReq) =>
    rootApiConnector
      .post<CycleCountSessionType>(ENDPOINT.SUBMIT_LINE(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;

  complete = (id: string, body?: CompleteCycleCountReq) =>
    rootApiConnector
      .post<CycleCountSessionType>(ENDPOINT.COMPLETE(id), body ?? {})
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;

  cancel = (id: string) =>
    rootApiConnector
      .post<CycleCountSessionType>(ENDPOINT.CANCEL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<CycleCountSessionType>;
}

export const cycleCountApi = new CycleCountApi();
