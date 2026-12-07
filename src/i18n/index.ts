import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import zh from './locales/zh.json';

export const resources = {
  zh: { translation: zh },
  en: { translation: en },
} as const;

void i18next.use(initReactI18next).init({
  resources,
  lng: 'zh',
  fallbackLng: 'zh',
  initAsync: false,
  interpolation: {
    escapeValue: false,
  },
});

export { i18next as i18n };
