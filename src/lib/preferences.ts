import { PreferencesV1Schema, type PreferencesV1 } from '../domain/schemas';
import { PREFERENCES_KEY } from './storage';

export type Language = PreferencesV1['lang'];
export type Theme = PreferencesV1['theme'];

const THEME_COLOR: Record<Theme, string> = {
  light: '#f3eee4',
  dark: '#12181e',
};

export function resolveInitialLanguage(): Language {
  if (typeof window === 'undefined') {
    return 'zh';
  }

  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (raw) {
      const result = PreferencesV1Schema.safeParse(JSON.parse(raw));
      if (result.success) {
        return result.data.lang;
      }
    }
  } catch {
    // Invalid stored JSON is treated as an unset preference.
  }

  const browserLanguage = typeof navigator === 'undefined' ? '' : navigator.language.toLowerCase();
  if (browserLanguage.startsWith('zh')) return 'zh';
  if (browserLanguage.startsWith('en')) return 'en';
  return 'zh';
}

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

export function applyLanguage(lang: Language): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
}
