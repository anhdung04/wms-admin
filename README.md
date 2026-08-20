# 🚀 Core Source Frontend — Tài liệu tổng hợp Base Source

> React 18 | Ant Design 5 | Vite 6 | TypeScript | Zustand | TanStack Query | Tailwind CSS

---

## 📋 Mục lục

1. [Tổng quan kiến trúc](#1-tổng-quan-kiến-trúc)
2. [Cấu trúc thư mục](#2-cấu-trúc-thư-mục)
3. [Cài đặt & Cấu hình môi trường](#3-cài-đặt--cấu-hình-môi-trường)
4. [Connectors (Mạng & API)](#4-connectors-mạng--api)
   - [rootApiConnector](#41-rootapiconnector)
   - [optionalApiConnector](#42-optionalapiconnector)
   - [fakeApiConnector](#43-fakeapiconnector)
   - [graphqlApiConnector](#44-graphqlapiconnector)
5. [Quản lý trạng thái (State Management)](#5-quản-lý-trạng-thái-state-management)
   - [Global State (Zustand)](#51-global-state-zustand)
   - [Server State (TanStack Query)](#52-server-state-tanstack-query)
6. [Hệ thống Layout & Routing](#6-hệ-thống-layout--routing)
7. [Internationalization (i18n)](#7-internationalization-i18n)
8. [UI Framework & Styling](#8-ui-framework--styling)
9. [Common Components & Helpers](#9-common-components--helpers)
10. [Hướng dẫn tạo Feature mới](#10-hướng-dẫn-tạo-feature-mới)

---

## 1. Tổng quan kiến trúc

```
Core Source Frontend là một React base template cao cấp được tối ưu cho các hệ thống quản trị (Admin Dashboard).
Được thiết kế theo kiến trúc module hóa, hỗ trợ đa ngôn ngữ, phân quyền động và hiệu năng cao.
```

**Tech stack mặc định:**

| Lớp              | Công nghệ                        |
| ---------------- | -------------------------------- |
| Framework        | React 18 (Hooks)                 |
| Build Tool       | Vite 6                           |
| UI Framework     | Ant Design 5 (CSS-in-JS)         |
| Styling          | Tailwind CSS + PostCSS           |
| State Management | Zustand                          |
| Data Fetching    | TanStack Query (v5) + Axios      |
| Router           | React Router (v7)                |
| i18n             | react-i18next                    |
| Code Quality     | ESLint (antfu config) + Prettier |
| Manager          | Bun                              |

---

## 2. Cấu trúc thư mục

```
src/
├── @core/
│   ├── network/                # Lớp cấu hình Axios (createHttpClient)
│   └── dto/                    # Các Data Transfer Object dùng chung
│
├── api/                        # ⭐ Định nghĩa các Service gọi API
│   ├── @common/                # Helper xử lý response API (snake_case -> camelCase)
│   ├── auth/                   # Login, Profile, Password...
│   └── example/
│
├── connectors/                 # ⭐ TẤT CẢ API connectors (root, optional, fake, graphql)
│   ├── api/
│   │   ├── root-api.connector.ts
│   │   └── optional-api.connector.ts
│   └── graphql.connector.ts
│
├── store/                      # ⭐ Zustand stores (auth, preferences, account, tabs...)
│
├── views/                      # ⭐ Thư mục chứa các trang (Pages)
│   ├── @core/                  # Login, Error pages, Guards
│   └── main/                   # Các module business (Home, Profile, Demo...)
│
├── components/                 # UI Components dùng chung (BaseCard, BaseSelect...)
├── hooks/                      # Custom hooks dùng chung (useSocket, useProfile...)
├── layout/                     # Cấu trúc giao diện (Sidebar, Tabbar, Breadcrumb...)
├── router/                     # Cấu hình Routing (Static & Async routes)
├── locales/                    # Tệp tin đa ngôn ngữ (vi, en, zh)
├── styles/                     # Global CSS, Antd & Tailwind theme config
├── utils/                      # Utility functions (request, tree, validator...)
├── app.tsx                     # Root Component & Providers
└── index.tsx                   # Entry point
```

---

## 3. Cài đặt & Cấu hình môi trường

Dự án sử dụng **Bun** để tối ưu tốc độ cài đặt và chạy task.

```bash
# Cài dependencies
bun install

# Chạy dev
bun dev
```

**File `.env` cần thiết:**

```env
# App config
VITE_APP_NAME="React Antd Admin"
VITE_APP_BASE_URL="/"

# API Base URL
VITE_ROOT_API_BASE_URL="https://api.your-domain.com"

# SSO / OAuth2 config (Optional)
VITE_SSO_CLIENT_ID="your_client_id"
```

---

## 4. Connectors (Mạng & API)

Hệ thống cung cấp sẵn các Connector dựa trên Axios được cấu hình sẵn Interceptors để xử lý Token, Language và Error.

### 4.1 rootApiConnector

Dùng để gọi các API chính của hệ thống (mặc định trỏ về `VITE_ROOT_API_BASE_URL`). Tự động đính kèm `Authorization` token từ store.

### 4.2 optionalApiConnector

Dùng để gọi các API bên ngoài không cố định URL. Bạn truyền URL đầy đủ vào method.

### 4.3 fakeApiConnector

Dùng phối hợp với `vite-plugin-fake-server` để mock dữ liệu khi backend chưa có API xong.

### 4.4 graphqlApiConnector

Connector chuyên dụng để gọi các server GraphQL.

```typescript
import { rootApiConnector } from '~/connectors';

// Cách dùng trong api service
const getUserInfo = () => rootApiConnector.get('/api/user/info');
```

---

## 5. Quản lý trạng thái (State Management)

### 5.1 Global State (Zustand)

Nằm trong `src/store/`. Dùng cho các trạng thái toàn cục như User Info, Theme Preferences, Tabs...

```typescript
import { useAuthStore } from '~/store';

const { accessToken, setToken } = useAuthStore();
```

### 5.2 Server State (TanStack Query)

Nằm trong `src/hooks/` hoặc dùng trực tiếp trong component để cache dữ liệu từ API.

---

## 6. Hệ thống Layout & Routing

Hệ thống hỗ trợ 3 chế độ Layout chính cấu hình tại `preferences.store`:

- **Sidebar**: Menu bên trái truyền thống.
- **Mixed**: Menu ngang kết hợp dọc.
- **Mobile**: Giao diện tối ưu cho thiết bị di động.

**Routing**:

- **Static Routes**: Các trang Public (Login, 404).
- **Async Routes**: Các trang Business, hỗ trợ render động từ API trả về (Phân quyền server-side).

---

## 7. Internationalization (i18n)

Sử dụng `react-i18next`. Các tệp JSON định nghĩa ngôn ngữ nằm trong `src/locales/`.

```typescript
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
return <h1>{t('common.welcome')}</h1>;
```

---

## 8. UI Framework & Styling

- **Ant Design 5**: Tận dụng Design Token để thay đổi theme Runtime mà không cần reload trang.
- **Tailwind CSS**: Dùng cho các CSS utility nhanh và Responsive layout. Đã được cấu hình để mapping màu từ Ant Design.

---

## 9. Common Components & Helpers

Hệ thống tích hợp sẵn nhiều components/utils hữu ích:

- **KeepAlive**: Caching trạng thái trang web khi chuyển tab.
- **API Helper**: Tự động chuyển đổi `snake_case` từ DB sang `camelCase` cho Frontend.
- **NProgress**: Thanh tiến trình tải trang.

---

## 10. Hướng dẫn tạo Feature mới

### Bước 1: Khai báo API Service

Tạo thư mục trong `src/api/your-feature/`.

```typescript
// src/api/product/index.ts
import { rootApiConnector } from '~/connectors';

export const productApi = {
  getList: params => rootApiConnector.get('/api/products', { params }),
};
```

### Bước 2: Tạo view (Page)

Tạo thư mục trong `src/views/main/your-feature/`.

```tsx
// src/views/main/product/index.tsx
import { useTranslation } from 'react-i18next';

export default function ProductPage() {
  const { t } = useTranslation();
  return <div>{t('product.title')}</div>;
}
```

### Bước 3: Đăng ký Route

Thêm route vào `src/router/app.routes.ts` hoặc config trên Dashboard nết dùng Async Routes.

---

## 📌 Tóm tắt nhanh

| Cần dùng           | Truy cập từ             |
| ------------------ | ----------------------- |
| Gọi API hệ thống   | `rootApiConnector`      |
| Lấy thông tin User | `useAccountStore`       |
| Thay đổi ngôn ngữ  | `usePreferencesStore`   |
| Translate text     | `useTranslation()` hook |
| Antd Theme         | `theme` từ `antd`       |
| Utils              | `~/utils`               |
