import type { UserInfoType } from '~/api/auth/types';
import { authApi } from '~/api/auth';

import { create } from 'zustand';

const initialState: UserInfoType = {
  id: '',
  username: '',
  fullName: '',
  avatar: '',
  tenantId: '',
  type: '',
  roles: [],
  permissionCodes: [],
  warehouseIds: [],
};

type AccountState = UserInfoType;

interface AccountAction {
  getUserInfo: () => Promise<UserInfoType>;
  setUserInfo: (user: UserInfoType) => void;
  reset: () => void;
}

export const useAccountStore = create<AccountState & AccountAction>()(set => ({
  ...initialState,

  getUserInfo: async () => {
    const response = await authApi.getUserInfo();
    set({
      ...response,
    });
    return response;
  },

  setUserInfo: user => {
    set({
      ...user,
    });
  },

  reset: () => {
    return set({
      ...initialState,
    });
  },
}));
