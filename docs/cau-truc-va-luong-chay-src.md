`# Cấu trúc `src` và luồng chạy khi khởi động ứng dụng

Tài liệu mô tả thư mục `src`, vai trò từng phần, và thứ tự thực thi từ lúc chạy dev server đến khi màn hình đầu tiên hiển thị.

## Cách khởi động dự án

- **Bundler / dev server**: Vite (`vite.config.ts`).
- **Lệnh**: `bun dev` hoặc `npm run dev` (script `dev`: `vite --host`).
- **Cổng**: trong `vite.config.ts` đang đặt `server.port: 3001` (có thể đổi theo môi trường).
- **Entry HTML**: `index.html` nạp module `src/index.tsx` vào `<div id="root">`.

Khi trình duyệt tải trang, luồng JavaScript bắt đầu từ `src/index.tsx`.

---

## Luồng khởi động (từ trên xuống)

```mermaid
flowchart TD
  A[index.html] --> B[src/index.tsx setupApp]
  B --> C[setupI18n]
  B --> D[setupLoading]
  B --> E[createRoot + render]
  E --> F[TanstackQuery]
  F --> G[App]
  G --> H[ConfigProvider Ant Design]
  H --> I[AntdApp / JSSThemeProvider]
  I --> J[RouterProvider router]
  J --> K[LayoutRoot]
  K --> L[AuthGuard]
  L --> M[Outlet: route con]
```

### 1. `index.html` → `src/index.tsx`

- Script: `type="module" src="/src/index.tsx"`.
- React gắn vào phần tử `#root`.

### 2. `src/index.tsx` — hàm `setupApp()`

Thứ tự trong code có ý nghĩa:

1. **`setupI18n()`** (`src/locales/index.ts`): khởi tạo i18next + react-i18next, tài nguyên ngôn ngữ (`zh-CN`, `en-US`, `vi-VN`), đồng bộ `document.documentElement.lang` khi đổi ngôn ngữ.
2. **`setupLoading()`** (`src/plugins/loading.ts`): chèn overlay loading (DOM + CSS) trước `#root` để người dùng thấy spinner trong lúc bundle/route lazy load (comment trong code: loading có thể dùng chuỗi i18n nên i18n phải chạy trước).
3. **`createRoot(...).render(...)`**:
   - **`TanstackQuery`** (`src/components/tanstack-query/index.tsx`): bọc `QueryClientProvider` (TanStack React Query) + DevTools (dev).
   - **`App`**: lớp giao diện toàn cục (theme Ant Design, router).

### 3. `src/app.tsx` — shell ứng dụng

- **`usePreferences()`**: đọc cấu hình UI (ngôn ngữ, dark/light, màu chủ đạo, tabbar, v.v.) từ store preferences.
- **`useScrollToHash()`**: xử lý anchor/hash khi điều hướng.
- **`ConfigProvider` (antd)**: locale Ant theo ngôn ngữ, token theme (dark algorithm, radius, màu primary).
- **`AntdApp`**: context cho message/modal/notification của Ant Design 5.
- **`JSSThemeProvider`**: theme cho `react-jss` nếu component dùng JSS.
- **`Suspense`**: bọc `RouterProvider` (route lazy load).
- **`RouterProvider`**: nhận `router` được tạo trong `src/router/index.ts`.

### 4. `src/router/index.ts` — router gốc

- **`rootRoute`**: một route cha `path: '/'`, `id: ROOT_ROUTE_ID`, **`Component: LayoutRoot`**, `children: baseRoutes`.
- **`loader` / `shouldRevalidate`**: nếu bật `transitionProgress` trong preferences thì gọi NProgress khi chuyển route lần đầu.
- **`createRouter()`**:
  - Nếu `import.meta.env.VITE_ROUTER_MODE === 'hash'` → `createHashRouter`.
  - Ngược lại → `createBrowserRouter` với `basename: import.meta.env.BASE_URL`.

### 5. `src/router/app.routes.ts` — ghép route cố định và route cần quyền

- **`baseRoutes`**: `ascending([...coreRoutes, ...publicRoutes])` — luôn có trong cây route (login, exception, public, v.v.).
- **`accessRoutes`**: `mainRoutes` — module nghiệp vụ chính (home, demo, personal-center, …), dùng để **sinh route động theo quyền** (frontend/backend tùy cấu hình store preferences).
- **`whiteRouteNames`**: danh sách path **không** kích hoạt luồng fetch user trong `AuthGuard` theo nghĩa “đã login nhưng chưa authorized” (gồm login + path public).

`coreRoutes` export từ `src/views/@core/core.routes.ts` (auth + exception + fallback).  
`mainRoutes` và `publicRoutes` được gộp tự động bằng `import.meta.glob('./**/*.routes.ts')` trong `main.routes.ts` và `public.routes.ts`.

### 6. `src/layout/layout-root/index.tsx` — layout gốc sau router

- **`ErrorBoundary`** (`react-error-boundary`) + `PageError` khi lỗi render.
- **`AuthGuard`**: đăng nhập, tải user, gắn route động, kiểm tra role.
- **`Outlet`**: render route con đã match.
- Side effects: `document.title` (nếu bật dynamic title), class `dark` trên `<html>`, `NProgress.done()` khi `pathname` đổi.

### 7. `src/views/@core/@guard/auth-guard.tsx` — bảo mật và dữ liệu user

Luồng tóm tắt (thứ tự trong file quan trọng):

| Trạng thái | Hành vi chính |
|------------|----------------|
| Path thuộc whitelist public (không gồm login trong nhóm `noLoginWhiteList`) | `hideLoading()`, render `children` ngay. |
| Chưa đăng nhập | Nếu không phải `LOGIN_PATH` → `Navigate` tới login (kèm `?redirect=`). Nếu đang ở login → render login. |
| Đã đăng nhập + đang vào `/login` | Redirect theo query `redirect` hoặc về `import.meta.env.VITE_BASE_HOME_PATH`. |
| Đã đăng nhập + path không whitelist + chưa có user (`!isAuthorized`) | `useEffect` chạy `fetchUserInfoAndRoutes()`: `getUserInfo()`, tùy cấu hình gọi thêm API route backend, merge với `generateRoutesByFrontend(accessRoutes, roles)`, `setAccessStore` → trong store gọi `router.patchRoutes(ROOT_ROUTE_ID, routes)`, sau đó `navigate` cùng URL với `replace` + `flushSync`. |
| Đã đăng nhập nhưng chưa xong user hoặc chưa `isAccessChecked` | Trả về `null` (màn hình trống; overlay loading HTML vẫn có thể hiện). |
| Đã đủ điều kiện | `hideLoading()`, nếu `pathname === '/'` → redirect home. Kiểm tra `handle.roles`, `ignoreAccess`, route có children không index → 403/404 theo rule. |

Nếu `Promise.allSettled` có rejected: code hiện tại gọi **logout** (nhánh navigate 500 đang comment).

### 8. `src/store/access.store.ts` — route động gắn vào React Router

- Ban đầu: `routeList` = `baseRoutes`, menu generate từ `baseRoutes`.
- **`setAccessStore`**: sort `baseRoutes + routes` mới, `router.patchRoutes(ROOT_ROUTE_ID, routes)`, cập nhật `wholeMenus`, `flatRouteList`, `isAccessChecked: true`.
- **`reset`**: khôi phục route gốc qua `router._internalSetRoutes(rootRoute)` và state ban đầu.

---

## Bản đồ thư mục `src` (theo vai trò)

| Thư mục / file | Vai trò |
|----------------|---------|
| `index.tsx` | Entry React: i18n, loading plugin, mount tree. |
| `app.tsx` | Ant Design ConfigProvider, theme, RouterProvider. |
| `router/` | Định nghĩa `router`, `app.routes`, utils flatten/generate menu, constants. |
| `layout/` | Layout shell: `layout-root`, `container-layout` (header/sidebar/tabbar/content), widgets. |
| `views/` | Pages: `@core` (auth, exception, guard), `main` (sau login), `public`. File `*.routes.ts` được glob để nạp route. |
| `components/` | Component dùng chung (table, form, antd-app, tanstack-query, …). |
| `api/` | Hàm gọi HTTP theo module, thường qua connector. |
| `connectors/` | HTTP client: `root-api.connector.ts` (baseURL env, Bearer + header ngôn ngữ), graphql, fake API. |
| `@core/` | Lớp dùng chung (network/http-client, DTO, …). |
| `store/` | Zustand: auth (token persist), account (user), access (route động), preferences, tabs, global. |
| `hooks/` | Hook tái sử dụng. |
| `locales/` | i18n resources + helper. |
| `plugins/` | Loading / hide-loading gắn DOM ngoài React. |
| `styles/` | CSS toàn cục, theme Ant Design. |
| `utils/` | Tiện ích (cn, NProgress, route search, …). |
| `types/` | Khai báo type (ví dụ mở rộng router). |
| `common/` | Enum, constants. |
| `assets/` | SVG, icon, static. |

---

## Route nghiệp vụ mẫu (`views/main`)

File như `home/home.routes.ts` thường có:

- `path` (ví dụ `/home`).
- `Component`: thường `ContainerLayout` cho vùng có sidebar/header.
- `children`: route con; page hay `lazy(() => import(...))`.
- `handle`: title, icon, `order` menu, `roles`, `ignoreAccess`.

Tham chiếu thứ tự menu: `main-menu.order.ts`.

---

## Gọi API

- `connectors/api/root-api.connector.ts`: axios với token và ngôn ngữ trong header.
- Dev: `vite-plugin-fake-server` trong `vite.config.ts` (`basename: '/api'`) phục vụ mock.

Biến môi trường Vite (ví dụ `VITE_ROOT_API_BASE_URL`, `VITE_BASE_HOME_PATH`, `VITE_ROUTER_MODE`) cần cấu hình qua `.env` phù hợp môi trường.

---

## Tóm tắt một dòng

**Start** → Vite tải `index.tsx` → i18n + loading DOM → React render `TanstackQuery` → `App` (Ant Design) → `RouterProvider` → `LayoutRoot` → `AuthGuard` (user + patch route động nếu cần) → `Outlet` render page (thường `ContainerLayout` + lazy component).
