import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type {
  AssignWaveTasksReq,
  CreateWaveReq,
  ListWaveReq,
  WaveType,
} from './types';

export * from './types';

const BASE = 'api/client/wave';

const ENDPOINT = {
  LIST: BASE,
  CREATE: BASE,
  DETAIL: (id: string) => `${BASE}/${id}`,
  RELEASE: (id: string) => `${BASE}/${id}/release`,
  ASSIGN: (id: string) => `${BASE}/${id}/assign`,
  COMPLETE: (id: string) => `${BASE}/${id}/complete`,
  CANCEL: (id: string) => `${BASE}/${id}/cancel`,
};

class WaveApi {
  list = (params: ListWaveReq) =>
    rootApiConnector
      .get<IPageResponse<WaveType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<WaveType>>;

  detail = (id: string) =>
    rootApiConnector
      .get<WaveType>(ENDPOINT.DETAIL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WaveType>;

  create = (body: CreateWaveReq) =>
    rootApiConnector
      .post<WaveType>(ENDPOINT.CREATE, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WaveType>;

  release = (id: string) =>
    rootApiConnector
      .post<WaveType>(ENDPOINT.RELEASE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WaveType>;

  assign = (id: string, body: AssignWaveTasksReq) =>
    rootApiConnector
      .post<WaveType>(ENDPOINT.ASSIGN(id), body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WaveType>;

  complete = (id: string) =>
    rootApiConnector
      .post<WaveType>(ENDPOINT.COMPLETE(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WaveType>;

  cancel = (id: string) =>
    rootApiConnector
      .post<WaveType>(ENDPOINT.CANCEL(id))
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<WaveType>;
}

export const waveApi = new WaveApi();
