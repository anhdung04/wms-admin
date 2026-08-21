import { ascending } from '~/router/utils';
import { coreRoutes } from '~/views/@core/core.routes';
import { LOGIN_PATH } from '~/views/@core/core.path';
import { mainRoutes } from '~/views/main/main.routes';

const baseRoutes = ascending([...coreRoutes]);

const accessRoutes = [...mainRoutes];

const whiteRouteNames = [LOGIN_PATH];

export { accessRoutes, baseRoutes, whiteRouteNames };
