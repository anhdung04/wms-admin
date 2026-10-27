import type { IPageRequest } from '../@common';

export interface MemberType {
  id: string;
  username: string;
  fullName: string;
  avatar?: string | null;
  status: string;
  type?: string;
  createdDate?: string;
}

export interface ListMemberReq extends IPageRequest {
  keyword?: string;
  status?: string;
}
