/**
 * Nested language module map type
 */
interface LanguageModule<T> {
  [key: string]: T | any;
}

/**
 * Language file map from import.meta.glob
 */
type LanguageFileMap = Record<string, LanguageModule<LanguageFileMap>>;

export function getEnUsLang() {
  const langFiles = import.meta.glob<LanguageFileMap>('./en-US/**/*.json', {
    import: 'default',
    eager: true,
  });
  return organizeLanguageFiles(langFiles);
}

export function getViVnLang() {
  const langFiles = import.meta.glob<LanguageFileMap>('./vi-VN/**/*.json', {
    import: 'default',
    eager: true,
  });
  return organizeLanguageFiles(langFiles);
}

export function organizeLanguageFiles(files: LanguageFileMap) {
  const result: LanguageModule<LanguageFileMap> = {};

  for (const key in files) {
    const data = files[key];
    const fileArr = key?.split('/');
    const fileName = fileArr[fileArr?.length - 1];
    if (!fileName) continue;
    const name = fileName.split('.json')[0];
    if (name) result[name] = data;
  }

  return result;
}
