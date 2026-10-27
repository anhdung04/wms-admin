import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type { IPageResponse } from '../@common';
import type { ListMemberReq, MemberType } from './types';

export * from './types';

const BASE = 'api/client/members';

const ENDPOINT = {
  LIST: BASE,
};

class MemberApi {
  list = (params: ListMemberReq) =>
    rootApiConnector
      .get<IPageResponse<MemberType>>(ENDPOINT.LIST, params)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<IPageResponse<MemberType>>;

  getOptions = async () => {
    const res = await this.list({
      pageIndex: 1,
      pageSize: 1000,
      status: 'ACTIVE',
    });
    return res.data ?? [];
  };
}

export const memberApi = new MemberApi();
