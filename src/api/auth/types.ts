export interface PasswordLoginReq {
  username: string;
  password: string;
  /** Optional; FE does not collect this — API resolves by username when omitted */
  tenantId?: string;
}

export interface RefreshTokenResult {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
  member?: MemberSessionType;
}

export interface AuthType {
  accessToken: string;
  refreshToken: string;
}

export interface MemberRoleType {
  id: string;
  name?: string;
  status?: string;
  permissionCodes?: string[];
}

export interface MemberWarehouseType {
  id?: string;
  warehouseId: string;
  memberId?: string;
}

/** Member payload from wms_api login / me */
export interface MemberSessionType {
  id: string;
  username: string;
  fullName?: string;
  avatar?: string;
  tenantId: string;
  type?: string;
  status?: string;
  roles?: MemberRoleType[];
  warehouseMembers?: MemberWarehouseType[];
}

export interface AuthLoginResult extends AuthType {
  tokenType?: string;
  member: MemberSessionType;
}

export interface UserInfoType {
  id: string;
  username: string;
  fullName: string;
  avatar: string;
  tenantId: string;
  defaultWarehouseId?: string;
  type: string;
  permissionCodes?: string[];
  roles?: MemberRoleType[];
  warehouseIds?: string[];
}

export interface UpdateUserInfoDto {
  fullName?: string;
  avatar?: string;
  defaultWarehouseId?: string;
}

export interface ChangePasswordReq {
  oldPassword: string;
  newPassword: string;
}

export function mapMemberToUserInfo(member: MemberSessionType): UserInfoType {
  const roles = member.roles ?? [];
  const permissionCodes = Array.from(new Set(roles.flatMap(role => role.permissionCodes ?? [])));
  const warehouseIds = (member.warehouseMembers ?? []).map(row => row.warehouseId).filter(Boolean);

  return {
    id: member.id,
    username: member.username,
    fullName: member.fullName ?? member.username,
    avatar: member.avatar ?? '',
    tenantId: member.tenantId,
    type: member.type ?? '',
    roles,
    permissionCodes,
    warehouseIds,
    defaultWarehouseId: warehouseIds[0],
  };
}
