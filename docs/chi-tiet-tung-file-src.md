# Chi tiết tác dụng từng file trong `src`

Tài liệu giải thích **chức năng** của các file mã (TypeScript / TSX / CSS chính). Các nhóm file lặp (JSON i18n, SVG) được mô tả theo **quy ước thư mục**.

## Cách đọc

- Đường dẫn tương đối từ `src/`.
- Alias `~/` = `src/` (Vite).
- `index.ts` / `index.tsx` thường là **barrel export** của thư mục.

---

## Gốc `src/`

| File | Tác dụng |
|------|----------|
| `index.tsx` | Entry: `setupI18n`, `setupLoading`, `createRoot` + `TanstackQuery` + `App`. |
| `app.tsx` | `ConfigProvider` Ant Design, theme, i18n/dayjs, `RouterProvider`, `Suspense`. |
| `setupTests.ts` | Setup Vitest / Testing Library. |

---

## `@core/`

| File | Tác dụng |
|------|----------|
| `network/http-client.ts` | Factory axios: interceptor, get/post, xử lý lỗi/response. |
| `network/index.ts` | Export network. |
| `network/EHttpHeaders.ts`, `EMediaType.ts` | Hằng header / MIME. |
| `dto/api-exception.ts` | Kiểu/DTO lỗi API. |
| `dto/index.ts` | Export DTO. |

---

## `api/`

| File | Tác dụng |
|------|----------|
| `@common/api.helper.ts` | Helper gọi API chung. |
| `@common/index.ts`, `@common/types/index.ts` | Export và kiểu chung. |
| `auth/index.ts`, `auth/types.ts` | Login, user info, token flow, types. |
| `account/index.ts`, `account/types.ts` | API tài khoản. |
| `application/index.ts`, `application/types.ts` | API ứng dụng. |
| `custom-attribute/index.ts`, `types.ts` | Thuộc tính tùy chỉnh. |
| `example/index.ts`, `types.ts` | Mẫu API. |
| `home.ts` | API dashboard. |
| `notifications/index.ts`, `types.ts` | Thông báo. |
| `upload-file/index.ts`, `type.ts` | Upload file. |

---

## `assets/`

- `icons/index.tsx`: đăng ký icon SVG dạng React (SVGR).
- `icons/svg/*.svg`, `svg/*.svg`: tài nguyên vector / minh họa.

---

## `common/`

- `constants/*.ts`: config, options, pagination, regex, form rules; `index.ts` export.
- `enums/*.ts`: enum nghiệp vụ; `index.ts` export.
- `helpers/common.helper.ts`: hàm helper dùng chung.

---

## `components/` — từng file / thư mục

| File | Tác dụng |
|------|----------|
| `components/index.ts` | Barrel export các component export chính. |
| `components/access-control/index.ts` | Ẩn/hiện theo quyền/role. |
| `components/antd-app/index.tsx` | Bọc `App` của Ant Design 5 (context static functions). |
| `components/antd-app/constants.ts` | Hằng số cho antd-app. |
| `components/antd-app/utils.ts` | Tiện ích cho antd-app. |
| `components/antd-app/setup-antd-theme.ts` | Thiết lập theme Ant (nếu dùng). |
| `components/base-button/index.tsx` | Nút cơ bản (wrapper/style chung). |
| `components/base-card/index.tsx` | Card layout chuẩn. |
| `components/base-confirm-button/index.tsx` | Nút kèm xác nhận (Popconfirm/modal). |
| `components/base-filter/BaseFilter.tsx` | Khối filter form tái sử dụng (`README.md` hướng dẫn). |
| `components/base-modal/index.tsx` | Modal chuẩn hóa. |
| `components/base-select/BaseSelect.tsx` | Select bọc logic/style. |
| `components/base-select/index.ts` | Export base-select. |
| `components/base-table/index.tsx` | Bảng nâng cao (wrapper Pro/Ant). |
| `components/base-text/index.tsx` | Typography/text chuẩn. |
| `components/base-view/index.tsx` | Khung trang (padding, title). |
| `components/basic-button/index.tsx` | Nút theo design “basic”. |
| `components/basic-content/index.tsx` | Vùng nội dung trang (wrapper). |
| `components/basic-form/index.ts` | Export module form. |
| `components/basic-form/form-items/index.ts` | Export các item form. |
| `components/basic-form/form-items/form-tree-item.tsx` | Item form dạng cây. |
| `components/basic-table/index.tsx` | Bảng CRUD chuẩn dự án. |
| `components/basic-table/constants.ts` | Hằng số bảng. |
| `components/basic-table/styles.ts` | Style cho basic-table. |
| `components/basic-table/hooks/index.ts` | Export hooks của bảng. |
| `components/basic-table/hooks/use-table-scroll/index.ts` | Hook scroll ngang/dọc cho table. |
| `components/custom-attribute-fields/index.tsx` | Render field động theo custom attribute. |
| `components/department-select/index.tsx` | Select phòng ban (master data). |
| `components/enhanced-select/EnhancedSelect.tsx` | Select nâng cao (search, async, …). |
| `components/enhanced-select/index.ts` | Export enhanced-select. |
| `components/extra-data-display/index.tsx` | Hiển thị metadata/extra fields. |
| `components/fullscreen-button/index.tsx` | Bật/tắt fullscreen vùng layout. |
| `components/global-spin/index.tsx` | Spin toàn cục (loading overlay). |
| `components/iframe/index.tsx` | Nhúng URL trong iframe. |
| `components/jss-theme-provider/index.tsx` | Provider theme cho `react-jss`. |
| `components/member-select/index.tsx` | Select thành viên/người dùng. |
| `components/notification-bell/index.tsx` | Icon chuông + dropdown thông báo. |
| `components/page-error/index.tsx` | UI fallback khi `ErrorBoundary` bắt lỗi. |
| `components/presentations/warehouse-card/index.tsx` | Card presentation (ví dụ kho). |
| `components/scrollbar/index.tsx` | Thanh cuộn tùy biến (SimpleBar). |
| `components/tanstack-query/index.tsx` | `QueryClientProvider` + React Query Devtools. |
| `components/upload-file-s3/index.tsx` | Upload file (S3 / flow upload). |

---

## `connectors/`

| File | Tác dụng |
|------|----------|
| `index.ts` | Export API + graphql. |
| `graphql.connector.ts` | POST GraphQL qua `optionalApiConnector`. |
| `api/root-api.connector.ts` | Client chính: `VITE_ROOT_API_BASE_URL`, Bearer, header ngôn ngữ. |
| `api/optional-api.connector.ts` | `baseURL` rỗng — URL đầy đủ / GraphQL. |
| `api/fake-api.connector.ts` | Mock / fake server. |
| `api/helper/index.ts` | Xử lý lỗi response (`handerError`, …). |
| `api/index.ts` | Export các connector. |

---

## `hooks/`

| File | Tác dụng |
|------|----------|
| `index.ts` | Export một phần hooks (các file khác import trực tiếp). |
| `use-access/` | Quyền + flat route/menu. |
| `use-current-route/` | Route đang active + `handle`. |
| `use-device-type/` | mobile/tablet/desktop. |
| `use-language/` | Đổi ngôn ngữ. |
| `use-layout-menu/` | Menu + điều hướng. |
| `use-preferences/` | Theme/layout preferences. |
| `use-scroll-to-hash/` | Scroll tới `#hash`. |
| `use-screen-size/` | Breakpoint màn hình. |
| `use-toast/` | Toast thống nhất. |
| `use-master-data/use-department.ts`, `use-member.ts` | Master data. |
| `use-socket/use-socket.ts`, `use-notification-socket.ts` | WebSocket. |

---

## `layout/`

| File | Tác dụng |
|------|----------|
| `index.ts` | Export layout. |
| `constants.ts` | ID vùng DOM (ví dụ main content). |
| `layout-root/index.tsx` | ErrorBoundary, AuthGuard, Outlet, title, NProgress, class `dark`. |
| `parent-layout/index.tsx` | `Suspense` + `useOutlet` cho route lồng. |
| `container-layout/index.tsx` | Khung app: header, sidebar, tabbar, content, footer. |
| `layout-content/`, `layout-header/`, `layout-footer/` | Vùng nội dung, header, footer. |
| `layout-header/components/*` | Ngôn ngữ, theme, user menu, fullscreen. |
| `layout-sidebar/`, `layout-mixed-sidebar/`, `first-column-menu.tsx` | Sidebar đơn / mixed. |
| `layout-menu/*` | Menu Ant + `use-menu` + types + utils. |
| `layout-mobile-menu/` | Drawer menu mobile. |
| `layout-tabbar/*` | Tab đa trang; components kéo tab, maximize, options; hook dropdown. |
| `hooks/use-layout.ts` | Kiểu layout (top/two-column/mixed, width). |

### `layout/widgets/`

- `breadcrumb-views/`: breadcrumb.
- `global-search/`: tìm kiếm + `search-panel`, `search-footer`.
- `logo/`, `sider-trigger/`, `notification/`, `notification-container.tsx`.
- `version-monitor/`: kiểm tra phiên bản build.
- `preferences/`: drawer cài đặt; `switch-item`, `select-item`, `text-input`, `number-input-spinner`.
- `preferences/blocks/*`: general, layout, sidebar, tabbar, theme (`theme.tsx`, `builtin.tsx`), animation, footer; `blocks/index.ts`, `general/utils.ts`, `layout/constants.ts`.

---

## `locales/`

- `index.ts`: init i18next, `ANT_DESIGN_LOCALE`, `setupI18n`.
- `helper.ts`: `import.meta.glob` gộp JSON theo `vi-VN` / `en-US` / `zh-CN`.
- `t.tsx`: hàm `$t('key')`.
- `vi-VN/*.json`, `en-US/*.json`, `zh-CN/*.json`: chuỗi UI theo module (tên file = nhóm key).

---

## `plugins/`

- `index.ts`: export.
- `loading.ts`: overlay DOM trước khi React mount.
- `loading2.ts`: biến thể loader.
- `hide-loading.ts`: ẩn và remove overlay.

---

## `router/`

- `index.ts`: `createBrowserRouter` / `Hash`, `rootRoute`, `router`.
- `app.routes.ts`: `baseRoutes`, `accessRoutes`, `whiteRouteNames`.
- `config/constants.ts`: `ROOT_ROUTE_ID`, `isSendRoutingRequest`.
- `types/index.ts`: `AppRouteRecordRaw`, glob module types.
- `utils/*`: `ascending`, `flatten-routes`, `generate-menu-items-from-routes`, `generate-routes-from-frontend/backend`, `merge-route-modules`, `add-route-id-by-path`, `remove-trailing-slash`, `index.ts`.

---

## `store/`

- `index.ts`: export stores.
- `auth.store.ts`: token persist, login/logout.
- `account.store.ts`: user sau `getUserInfo`.
- `access.store.ts`: route/menu động + `router.patchRoutes`.
- `preferences/*`: state UI + `types.ts`.
- `tabs.store.ts`: tab đa trang.
- `global.store.ts`: flags/spin toàn cục.

---

## `styles/`

- `index.css`: import vào `index.tsx`.
- `base.css`, `global.css`, `animation.css`, `keep-alive.css`.
- `theme/antd/antd-theme.ts`, `css-variables.ts`: token Ant tùy chỉnh.

---

## `types/`

- `vite-env.d.ts`: `import.meta.env`.
- `global.d.ts`, `index.d.ts`: augment global.
- `router.d.ts`: mở rộng `RouteHandle` (title, roles, icon, order, …).

---

## `utils/`

- `index.ts`: export chung.
- `cn/`, `is/`, `is-dark-theme`, `is-light-theme`, `is-mac-os`, `is-windows-os`: tiện ích nhỏ.
- `toggle-html-class/`, `to-capitalize-case/`, `tree/`, `get-all-expanded-keys/`, `search-route/`, `remember-route/`, `static-antd/`.
- `progress/`: NProgress.
- `request/constants.ts`, `error-response.ts`, `global-progress.ts`, `go-login.ts`.

---

## `views/@core/`

- `core.path.ts`, `core.routes.ts`: path hằng số + gộp route core.
- `@guard/auth-guard.tsx`, `index.ts`, `utils.ts`: bảo vệ route + logic auth.
- `auth/auth.routes.ts`, `login/index.tsx`, `form-mode-context.ts`, `containers/*`: login/password/SSO/code/forgot/register/reset.
- `exception/*`: `exception.routes`, `fallback.routes`, trang 403/404/500/unknown-component.

## `views/main/`

- `main.routes.ts`: glob `**/*.routes.ts`.
- `main-menu.order.ts`: thứ tự menu.
- `home/*`: route + dashboard + `containers` (charts/cards).
- `demo/*`: route + trang demo + hooks.
- `personal-center/*`: path, routes, profile, settings, drawer đổi mật khẩu.
- `route-nest/*`: ví dụ menu đa cấp.

## `views/public/`

- `public.routes.ts` + `privacy-policy/`, `terms-of-service/`: route + page công khai.

---

## Liên quan

- Tổng quan luồng start: `docs/cau-truc-va-luong-chay-src.md`.

## Ghi chú

- Trang mới dưới `main`/`public`: thêm file `*.routes.ts` để `import.meta.glob` tự nhận.
- Style riêng một view: file `.css` cạnh component (ví dụ `my-profile/styles.css`).
