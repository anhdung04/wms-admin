import { createHttpClient } from '~/@core/network';
import { useAuthStore, usePreferencesStore } from '~/store';
import { AUTH_HEADER, LANG_HEADER } from '~/utils/request/constants';
import { handerError } from './helper';
import { message } from 'antd';
import { HttpStatusCode } from 'axios';
import { LOGIN_PATH } from '~/views/@core/core.path';

let refreshPromise: Promise<boolean> | null = null;

export const rootApiConnector = createHttpClient({
  baseURL: import.meta.env.VITE_ROOT_API_BASE_URL,
  timeout: 2 * 60 * 1000,
  beforeRequest: config => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.set(AUTH_HEADER, `Bearer ${accessToken}`);
    }
    config.headers.set(LANG_HEADER, usePreferencesStore.getState().language);
    return config;
  },
  refreshAccessToken: async () => {
    if (!refreshPromise) {
      refreshPromise = useAuthStore
        .getState()
        .refreshSession()
        .finally(() => {
          refreshPromise = null;
        });
    }
    return refreshPromise;
  },
  handleError: err => {
    const res = handerError(err);

    if (res.httpCode === HttpStatusCode.Unauthorized) {
      useAuthStore.getState().reset();

      const currentPath = window.location.pathname;
      const redirectPath =
        currentPath !== LOGIN_PATH ? `${LOGIN_PATH}?redirect=${encodeURIComponent(currentPath)}` : LOGIN_PATH;
      if (!window.location.pathname.startsWith(LOGIN_PATH)) {
        window.location.href = redirectPath;
      }
      message.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }

    return res;
  },
  handleResponse: async res => {
    return res.data;
  },
});
