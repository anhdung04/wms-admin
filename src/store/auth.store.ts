import type { AuthType, PasswordLoginReq } from '~/api/auth/types';
import { mapMemberToUserInfo } from '~/api/auth/types';
import { useAccessStore, useAccountStore, useTabsStore } from '~/store';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '~/api/auth';

const initialState = {
  accessToken: '',
  refreshToken: '',
};

type AuthState = AuthType;

interface AuthAction {
  login: (loginPayload: PasswordLoginReq) => Promise<void>;
  refreshSession: () => Promise<boolean>;
  logout: () => Promise<void>;
  reset: () => void;
}

export const useAuthStore = create<AuthState & AuthAction>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: async loginPayload => {
        // Clear prior account so AuthGuard re-fetches /me + builds menus
        useAccountStore.getState().reset();
        useAccessStore.getState().reset();
        const response = await authApi.login(loginPayload);
        set({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        });
      },

      refreshSession: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return false;
        try {
          const response = await authApi.refreshToken({ refreshToken });
          set({
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
          });
          if (response.member) {
            useAccountStore.getState().setUserInfo(mapMemberToUserInfo(response.member));
          }
          return true;
        } catch {
          return false;
        }
      },

      logout: async () => {
        const { refreshToken, accessToken } = get();
        if (accessToken && refreshToken) {
          try {
            await authApi.logout({ refreshToken });
          } catch {
            // Still clear local session even if revoke fails
          }
        }
        get().reset();
      },

      reset: () => {
        set({
          ...initialState,
        });
        useAccountStore.getState().reset();
        useAccessStore.getState().reset();
        useTabsStore.getState().resetTabs();
      },
    }),
    { name: 'access-token' },
  ),
);
