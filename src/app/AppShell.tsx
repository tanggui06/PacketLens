import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SkipLink } from '../components/SkipLink';
import { applyLanguage, applyTheme } from '../lib/preferences';
import { usePreferencesStore } from './store/preferences';
import { useUiStore } from './store/ui';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { t, i18n } = useTranslation();
  const theme = usePreferencesStore((state) => state.theme);
  const lang = usePreferencesStore((state) => state.lang);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const setLang = usePreferencesStore((state) => state.setLang);
  const offline = useUiStore((state) => state.offline);
  const setOffline = useUiStore((state) => state.setOffline);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyLanguage(lang);
    if (i18n.language !== lang) {
      void i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, [setOffline]);

  return (
    <div className={styles.shell}>
      <SkipLink />
      <header className={styles.header}>
        <span className={styles.brand}>{t('app.title')}</span>
        <div className={styles.controls}>
          {offline ? (
            <span className={styles.offline} role="status" data-testid="offline-badge">
              {t('app.offline')}
            </span>
          ) : null}
          <div className={styles.language} role="group" aria-label={t('preferences.language')}>
            <button
              type="button"
              className={lang === 'zh' ? styles.activeControl : styles.control}
              aria-pressed={lang === 'zh'}
              data-testid="language-zh"
              onClick={() => setLang('zh')}
            >
              中
            </button>
            <button
              type="button"
              className={lang === 'en' ? styles.activeControl : styles.control}
              aria-pressed={lang === 'en'}
              data-testid="language-en"
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            className={styles.themeToggle}
            aria-pressed={theme === 'dark'}
            aria-label={
              theme === 'dark' ? t('preferences.switchToLight') : t('preferences.switchToDark')
            }
            data-testid="theme-toggle"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? t('preferences.themeLight') : t('preferences.themeDark')}
          </button>
        </div>
      </header>
      <main id="main-content" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
