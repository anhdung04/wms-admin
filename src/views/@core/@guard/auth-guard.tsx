import { useCurrentRoute } from '~/hooks';
import { hideLoading, setupLoading } from '~/plugins';
import { EXCEPTION_403_PATH, EXCEPTION_404_PATH, LOGIN_PATH } from '~/views/@core/core.path';
import { accessRoutes, whiteRouteNames } from '~/router/app.routes';
import { generateRoutesByFrontend } from '~/router/utils';
import { useAccessStore, useAuthStore, useAccountStore } from '~/store';

import { useEffect } from 'react';
import { matchRoutes, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';

import { removeDuplicateRoutes } from './utils';

const noLoginWhiteList = Array.from(whiteRouteNames).filter(item => item !== LOGIN_PATH);

interface AuthGuardProps {
  children?: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentRoute = useCurrentRoute();
  const { pathname, search } = useLocation();
  const isLogin = useAuthStore(state => Boolean(state.accessToken));
  const logout = useAuthStore(state => state.logout);
  const isAuthorized = useAccountStore(state => Boolean(state.id));
  const getUserInfo = useAccountStore(state => state.getUserInfo);
  const userRoles = useAccountStore(state => state.roles);
  const { setAccessStore, isAccessChecked, routeList } = useAccessStore();

  const isPathInNoLoginWhiteList = noLoginWhiteList.includes(pathname);

  useEffect(() => {
    async function fetchUserInfoAndRoutes() {
      setupLoading();

      const [userInfoResult] = await Promise.allSettled([getUserInfo()]);
      const latestRoles: string[] = [];

      if (userInfoResult.status === 'fulfilled') {
        const roles = userInfoResult.value?.roles ?? [];
        latestRoles.push(
          ...roles
            .map((role: string | { name?: string }) =>
              typeof role === 'string' ? role : role?.name,
            )
            .filter((name): name is string => Boolean(name)),
        );
      }

      const uniqueRoutes = removeDuplicateRoutes(generateRoutesByFrontend(accessRoutes, latestRoles));
      setAccessStore(uniqueRoutes);

      if (userInfoResult.status === 'rejected') {
        logout();
        return;
      }

      navigate(`${pathname}${search}`, {
        replace: true,
        flushSync: true,
      });
    }

    if (!whiteRouteNames.includes(pathname) && isLogin && !isAuthorized) {
      fetchUserInfoAndRoutes();
    }
  }, [pathname, isLogin, isAuthorized, getUserInfo, setAccessStore, navigate, search, logout]);

  if (isPathInNoLoginWhiteList) {
    hideLoading();
    return children;
  }

  if (!isLogin) {
    hideLoading();
    if (pathname !== LOGIN_PATH) {
      const redirectPath = pathname.length > 1 ? `${LOGIN_PATH}?redirect=${pathname}${search}` : LOGIN_PATH;
      return <Navigate to={redirectPath} replace />;
    }
    return children;
  }

  if (pathname === LOGIN_PATH) {
    const redirectPath = searchParams.get('redirect');
    if (redirectPath?.length && redirectPath !== pathname) {
      return <Navigate to={redirectPath} replace />;
    }
    return <Navigate to={import.meta.env.VITE_BASE_HOME_PATH} replace />;
  }

  if (!isAuthorized || !isAccessChecked) {
    return null;
  }

  hideLoading();

  if (pathname === '/') {
    return <Navigate to={import.meta.env.VITE_BASE_HOME_PATH} replace />;
  }

  const routeRoles = currentRoute?.handle?.roles;
  const ignoreAccess = currentRoute?.handle?.ignoreAccess;

  if (ignoreAccess === true) {
    return children;
  }

  const matches = matchRoutes(routeList, pathname) ?? [];
  const hasChildren = matches[matches.length - 1]?.route?.children?.filter(item => !item.index)?.length;
  if (hasChildren && hasChildren > 0) {
    return <Navigate to={EXCEPTION_404_PATH} replace />;
  }

  const roleNames = (userRoles ?? []).map(role => (typeof role === 'string' ? role : role?.name ?? ''));
  const hasRoutePermission = roleNames.some(role => routeRoles?.includes(role));
  if (routeRoles && routeRoles.length && !hasRoutePermission) {
    return <Navigate to={EXCEPTION_403_PATH} replace />;
  }

  return children;
}
