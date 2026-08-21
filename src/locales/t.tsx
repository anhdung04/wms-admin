/**
 * Identity helper for i18n-ally key hints in TS/TSX route files.
 * Does not translate at runtime — pass the same key to `t()` / `useTranslation`.
 */
export function $t(path: string) {
  return path;
}
