import type { InitOptions } from 'i18next';

import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import zhCN from 'antd/locale/zh_CN';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getEnUsLang, getViVnLang, getZhCnLang } from './helper';

export * from './t';

export type LanguageType = 'zh-CN' | 'en-US' | 'vi-VN';

export const ANT_DESIGN_LOCALE = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'vi-VN': viVN,
};

export const i18nResources = {
  'zh-CN': {
    translation: getZhCnLang(),
  },
  'en-US': {
    translation: getEnUsLang(),
  },
  'vi-VN': {
    translation: getViVnLang(),
  },
};

export const i18nInitOptions: InitOptions = {
  lng: 'vi-VN',
  resources: i18nResources,
  saveMissing: import.meta.env.DEV,
  missingKeyHandler: (_languages, _namespace, translationKey) => {
    if (import.meta.env.PROD || translationKey === '404') {
      return;
    }
    console.warn(`[i18n] Missing key '${translationKey}' in '${i18next.language}'`);
  },
};

export const i18n = i18next.use(initReactI18next);

export function setupI18n() {
  i18n.init(i18nInitOptions);
  /**
   * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang
   */
  i18next.on('languageChanged', lng => {
    document.documentElement.lang = lng;
  });
}
