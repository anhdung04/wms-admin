import type { AppRouteRecordRaw, RouteFileModule } from '~/router/types';
import { mergeRouteModules } from '~/router/utils';

const mainRouteFiles: RouteFileModule = import.meta.glob('./**/*.routes.ts', {
  eager: true,
});

export const mainRoutes: AppRouteRecordRaw[] = mergeRouteModules(mainRouteFiles);
