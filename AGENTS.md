# WMS Frontend (Admin Dashboard) Rules & Guardrails

## 1. Frontend Stack & Runtime

- **Framework & Language**: React 18 (Hooks), TypeScript (Strict Mode).
- **Build Tool**: Vite 6 (Configured with `@vitejs/plugin-react` and `vite-plugin-fake-server`).
- **UI & Styling**: Ant Design 5 (CSS-in-JS Tokens) + Tailwind CSS + PostCSS.
- **Routing**: React Router v7 (Configured in `src/router/`).
- **State Management**: Zustand (Client/UI State) + TanStack Query v5 (Server State).
- **Internationalization**: `react-i18next` (`vi-VN`, `en-US`, `zh-CN`).
- **Package Manager**: **Bun** (`bun.lock`). AI **MUST NOT** run `yarn` or `npm` in `wms_admin`.

---

## 2. Directory & Module Structure

```text
src/
├── @core/                # Network Axios instance (http-client.ts) & global DTOs
├── api/                  # API services (@common, auth, upload-file, custom-attribute)
├── assets/               # SVG, Icons, static illustrations
├── common/               # Constants, Enums, regex form validation rules (rules.ts)
├── components/           # Shared UI wrappers (BaseCard, BaseTable, BasicForm, BaseModal)
├── connectors/           # HTTP connectors (rootApi, optionalApi, fake, graphql)
├── hooks/                # Custom React hooks (useAccess, usePreferences, useToast)
├── layout/               # Layout shells (ContainerLayout, Sidebar, Header, Tabbar)
├── locales/              # i18n translations (vi-VN, en-US, zh-CN)
├── plugins/              # Loading overlay & progress plugins
├── router/               # Static baseRoutes & dynamic accessRoutes generator
├── store/                # Zustand stores (auth, account, access, preferences, tabs)
├── styles/               # Global CSS, Ant Design token theme mapping
├── types/                # TypeScript type declarations
├── utils/                # Utility helpers (cn, request, tree, nprogress)
├── views/                # UI Pages:
│   ├── @core/            # Auth login, Exceptions (403, 404, 500), Guards
│   └── main/             # Business views (home, personal-center)
├── app.tsx               # App shell, Ant Design ConfigProvider, RouterProvider
└── index.tsx             # Client entrypoint (setupApp, setupI18n, setupLoading)
```

- **Import alias**: AI **MUST** use path alias `~/` mapping to `src/` (e.g., `import { rootApiConnector } from '~/connectors'`).

---

## 3. UI Framework & Styling Rules

1. **Ant Design 5 Design Tokens**:
   - AI **MUST** use Ant Design 5 components (`Button`, `Table`, `Form`, `Input`, `Select`, `Modal`, `Drawer`, `Card`).
   - Theming is dynamic and controlled by `preferences.store` and Ant Design's `ConfigProvider`. AI **MUST NOT** hardcode fixed color codes that break Dark/Light theme switching.
2. **Tailwind CSS Integration**:
   - Tailwind utility classes **SHOULD** be used for layout, spacing, flexbox, grid, and responsiveness.
   - For custom component styling, AI **SHOULD** use Tailwind classes or LESS modules where appropriate.
3. **Shared UI Components**:
   - AI **SHOULD** reuse standard wrappers from `src/components/`:
     - `BaseCard`: Standard card wrapper.
     - `BaseTable` / `BasicTable`: Standard table with pagination and sorting.
     - `BasicForm`: Standard form with grid layout and validation integration.
     - `BaseModal` / `BaseConfirmButton`: Dialogs and confirmation actions.

---

## 4. API Connectors & Data Flow

1. **Connector Usage**:
   - `rootApiConnector` (from `~/connectors`): **BẮT BUỘC** dùng cho toàn bộ API gọi về Backend WMS (`VITE_ROOT_API_BASE_URL`). Interceptor tự động đính kèm `Authorization: Bearer <token>` và `Accept-Language`.
   - `optionalApiConnector`: Dùng cho API bên ngoài với custom URL.
   - `fakeApiConnector`: Dùng kết hợp `vite-plugin-fake-server` khi cần mock dữ liệu trong môi trường dev.
   - AI **MUST NOT** create new raw Axios or Fetch instances when calling backend APIs.
2. **Response Data Casing**:
   - Backend APIs return `snake_case` properties. AI **MUST** use `src/api/@common/api.helper.ts` (`apiHelper`) to transform API responses into frontend `camelCase` DTOs.

---

## 5. State Management Boundary

AI **MUST** strictly separate Client State and Server State:

| Category | Library & Location | Scope of Responsibility |
|---|---|---|
| **Server State** | **TanStack Query v5** (`useQuery`, `useMutation`) | Fetching, caching, background refetching, and cache invalidation of backend API data. |
| **Client / UI State** | **Zustand** (`src/store/`) | Global user session (`auth.store.ts`), profile & roles (`account.store.ts`), dynamic menu/routes (`access.store.ts`), theme & layout preferences (`preferences.store.ts`), open tabs (`tabs.store.ts`). |

- AI **MUST NOT** store server API cache in Zustand.
- AI **MUST NOT** use TanStack Query for pure local UI state.

---

## 6. Layout, Routing & Permission Guard

1. **Routing Pipeline**:
   - Static routes (`baseRoutes`): Login (`/login`), 403, 404, 500.
   - Dynamic business routes (`accessRoutes`): Loaded from `src/views/main/**/*.routes.ts`.
2. **AuthGuard Lifecycle**:
   - Located at `src/views/@core/@guard/auth-guard.tsx`.
   - If not logged in → Redirect to `/login?redirect=...`.
   - If logged in and routes not generated → Fetch `GET /api/client/auth/me`, generate authorized routes based on roles, patch into React Router via `router.patchRoutes()`, and update `access.store.ts`.
3. **UI Permission Checks**:
   - Wrap protected elements with `<AccessControl permissions={['...']}>` or check permissions via hook `useAccess()`.
   - AI **MUST NOT** remove permission checks or bypass `AuthGuard`.

---

## 7. Forms & Validation

- AI **MUST** use Ant Design `Form` (`<Form.Item name="..." rules={...}>`).
- Standard form validation rules and regular expressions **MUST** be imported from `src/common/constants/rules.ts` (e.g., `USERNAME_RULES`, `PASSWORD_RULES`, `PHONE_RULE`, `FORM_REQUIRED`).

---

## 8. Internationalization (i18n)

- The application uses `react-i18next`.
- User-facing text **MUST NOT** be hardcoded. Use the `useTranslation()` hook:
  ```tsx
  import { useTranslation } from 'react-i18next';
  const { t } = useTranslation();
  return <h1>{t('common.welcome')}</h1>;
  ```
- Translation keys **MUST** be defined in all 3 locale files: `src/locales/vi-VN/`, `src/locales/en-US/`, `src/locales/zh-CN/`.

---

## 9. Frontend Knowledge Routing & Source Inspection

Before implementing frontend views, connectors, or components, AI **MUST** load the relevant documentation and inspect the required source files:

| Frontend Task Type | Relevant Documentation | Source Inspection Checklist |
|---|---|---|
| **Frontend Architecture & Shell** | [`docs/architecture/frontend.md`](file:///Users/anhdung/Desktop/WMS/docs/architecture/frontend.md) | `src/layout/`, `src/app.tsx`, `src/views/@core/@guard/auth-guard.tsx` |
| **Backend API Endpoints & Contracts** | [`docs/analysis/api-map.md`](file:///Users/anhdung/Desktop/WMS/docs/analysis/api-map.md)<br>[`docs/business/<domain>/README.md`](file:///Users/anhdung/Desktop/WMS/docs/business/) | `src/connectors/root-api.connector.ts`<br>`src/api/@common/api.helper.ts`<br>`src/api/` |
| **New Feature View & Navigation** | [`docs/tasks/README.md`](file:///Users/anhdung/Desktop/WMS/docs/tasks/README.md)<br>[`docs/architecture/frontend.md`](file:///Users/anhdung/Desktop/WMS/docs/architecture/frontend.md) | `src/views/main/`<br>`src/router/`<br>`src/locales/vi-VN/`, `src/locales/en-US/`, `src/locales/zh-CN/` |
| **State Management & Dynamic Stores** | [`docs/architecture/frontend.md`](file:///Users/anhdung/Desktop/WMS/docs/architecture/frontend.md) | `src/store/access.store.ts`<br>`src/store/auth.store.ts`<br>`src/store/preferences.store.ts` |

---

## 10. Testing & Verification

- **Testing Framework**: Vitest with `@testing-library/react` (configured in `src/setupTests.ts` and `tests/`).
- **Validation Command**: Run `bun lint` and `bun test` in `wms_admin` to verify frontend changes.

---

## 11. Stale Documentation & Discrepancy Handling

If AI discovers a discrepancy between documentation in `docs/` and actual frontend code:
1. **Source Code is King**: Follow the existing frontend conventions in `wms_admin/src/`.
2. **Do Not Mutate Code to Match Docs**: Do not break UI components to match outdated docs.
3. **Report Discrepancy**: Output the standard discrepancy alert:
   ```text
   Documentation discrepancy detected:
   Document: docs/...
   Document says: ...
   Source currently implements: ...
   Decision: Source is treated as current source of truth.
   ```
4. **Update Documentation**: When views, routes, connectors, or state patterns are modified, update `docs/architecture/frontend.md` and related docs.

