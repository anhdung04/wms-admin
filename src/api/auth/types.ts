import type { AppRouteRecordRaw } from '~/router/types';

export interface PasswordLoginReq {
  username: string;
  password: string;
}

export interface RefreshTokenResult {
  token: string;
  refreshToken: string;
}

export interface AuthType {
  accessToken: string;
  refreshToken: string;
}

export interface UserInfoType {
  id: string;
  username: string;
  fullName: string;
  avatar: string;
  defaultWarehouseId?: string;
  type: string;

  permissionCodes?: Array<string>;
  roles?: Array<string>;
  menus?: AppRouteRecordRaw[];
}

export interface AuthListProps {
  label: string;
  name: string;
  auth: string[];
}

export interface UpdateUserInfoDto {
  fullName?: string;
  avatar?: string;
  defaultWarehouseId?: string;
}

export interface ForgotPasswordReq {
  email: string;
  username: string;
}
export interface ResetPasswordReq {
  accountId: string;
  newPassword: string;
  confirmNewPassword: string;
  expired: string;
}
export interface ChangePasswordReq {
  oldPassword: string;
  newPassword: string;
}
