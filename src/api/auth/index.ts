import { rootApiConnector } from '~/connectors';
import { apiHelper } from '../@common/api.helper';
import type {
  AuthLoginResult,
  ChangePasswordReq,
  MemberSessionType,
  PasswordLoginReq,
  RefreshTokenResult,
  UpdateUserInfoDto,
  UserInfoType,
} from './types';
import { mapMemberToUserInfo } from './types';

export * from './types';

const BASE_AUTH = 'api/client/auth';
const BASE_MEMBERS = 'api/client/members';

const ENDPOINT = {
  LOGIN: `${BASE_AUTH}/login`,
  ME: `${BASE_AUTH}/me`,
  REFRESH: `${BASE_AUTH}/refresh`,
  LOGOUT: `${BASE_AUTH}/logout`,
  UPDATE_USER_INFO: `${BASE_MEMBERS}/update-user-info`,
  CHANGE_PASSWORD: `${BASE_MEMBERS}/change-password`,
};

class AuthApi {
  login = (body: PasswordLoginReq) => {
    return rootApiConnector
      .post<AuthLoginResult>(ENDPOINT.LOGIN, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<AuthLoginResult>;
  };

  /** Session member with roles + warehouseMembers (Bearer required). */
  getUserInfo = async (): Promise<UserInfoType> => {
    const member = (await rootApiConnector
      .get<MemberSessionType>(ENDPOINT.ME)
      .then(apiHelper.pipeSnakeCaseToCamelCase)) as MemberSessionType;
    return mapMemberToUserInfo(member);
  };

  updateUserInfo = (body: UpdateUserInfoDto) => {
    return rootApiConnector.post<UserInfoType>(ENDPOINT.UPDATE_USER_INFO, body);
  };

  refreshToken = (body: { readonly refreshToken: string }) => {
    return rootApiConnector
      .post<RefreshTokenResult>(ENDPOINT.REFRESH, body)
      .then(apiHelper.pipeSnakeCaseToCamelCase) as Promise<RefreshTokenResult>;
  };

  logout = (body: { readonly refreshToken: string }) => {
    return rootApiConnector.post<{ ok: true }>(ENDPOINT.LOGOUT, body);
  };

  changePassword = (body: ChangePasswordReq) => {
    return rootApiConnector.post(ENDPOINT.CHANGE_PASSWORD, body);
  };
}

export const authApi = new AuthApi();
