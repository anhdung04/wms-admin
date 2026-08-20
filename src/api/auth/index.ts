import { fakeApiConnector, rootApiConnector } from '~/connectors';
import type { AppRouteRecordRaw } from '~/router/types';
import { apiHelper } from '../@common/api.helper';
import type {
  AuthType,
  ChangePasswordReq,
  ForgotPasswordReq,
  PasswordLoginReq,
  RefreshTokenResult,
  ResetPasswordReq,
  UpdateUserInfoDto,
  UserInfoType,
} from './types';

export * from './types';

export const refreshTokenPath = 'refresh-token';
const ENDPOINT = {
  LOGIN: 'api/client/auth/login',
  GET_ASYNC_ROUTES: 'api/get-async-routes',
  GET_USER_INFO: 'api/client/auth/userinfo',
  UPDATE_USER_INFO: 'api/client/members/update-user-info',
  REFRESH_TOKEN: 'api/refresh-token',
  FORGOT_PASSWORD: 'api/client/auth/forgot-password',
  RESET_PASSWORD: 'api/client/auth/reset-password',
  CHANGE_PASSWORD: 'api/client/members/change-password',
};

class AuthApi {
  login = (body: PasswordLoginReq) => {
    return rootApiConnector
      .post<AuthType>(ENDPOINT.LOGIN, {
        ...body,
        // clientId: import.meta.env.VITE_SSO_CLIENT_ID,
        // clientSecret: import.meta.env.VITE_SSO_CLIENT_SECRET,
        // redirectUri: import.meta.env.VITE_SSO_REDIRECT_URI,
      })
      .then(apiHelper.pipeSnakeCaseToCamelCase);
  };

  forgotPassword = (body: ForgotPasswordReq) => {
    return rootApiConnector.post(ENDPOINT.FORGOT_PASSWORD, body);
  };

  resetPassword = (body: ResetPasswordReq) => {
    return rootApiConnector.post(ENDPOINT.RESET_PASSWORD, body);
  };

  ssoLogin = async () => {
    const apiUrl = import.meta.env.VITE_ROOT_API_BASE_URL;
    const redirectUri = encodeURIComponent(`${window.location.origin}/ape-callback`);
    window.location.href = `${apiUrl}/api/client/auth/ape?redirectUri=${redirectUri}`;
  };

  getUserInfo = async () => {
    const userInfo = await rootApiConnector.get<UserInfoType>(ENDPOINT.GET_USER_INFO);
    return {
      ...userInfo,
      avatar: userInfo.avatar,
    };
  };

  updateUserInfo = (body: UpdateUserInfoDto) => {
    return rootApiConnector.post<UserInfoType>(ENDPOINT.UPDATE_USER_INFO, body);
  };

  getAsyncRoutes = () => {
    return fakeApiConnector.get<AppRouteRecordRaw[]>(ENDPOINT.GET_ASYNC_ROUTES);
  };

  refreshToken = (body: { readonly refreshToken: string }) => {
    return fakeApiConnector.post<RefreshTokenResult>(ENDPOINT.REFRESH_TOKEN, body);
  };

  changePassword = (body: ChangePasswordReq) => {
    return rootApiConnector.post(ENDPOINT.CHANGE_PASSWORD, body);
  };
}
export const authApi = new AuthApi();
