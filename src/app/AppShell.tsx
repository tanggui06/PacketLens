import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RouteAnnouncer } from '../components/RouteAnnouncer';
import { SkipLink } from '../components/SkipLink';
import { PaletteLoading } from '../features/search/PaletteLoading';
import { ShortcutHelp } from '../features/shortcuts/ShortcutHelp';
import { applyLanguage, applyTheme } from '../lib/preferences';
import { usePreferencesStore } from './store/preferences';
import { useUiStore } from './store/ui';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
}

const loadCommandPalette = () => import('../features/search/CommandPalette');
const CommandPalette = lazy(() =>
  loadCommandPalette().then((module) => ({ default: module.CommandPalette })),
);

export function AppShell({ children }: AppShellProps) {
  const { t, i18n } = useTranslation();
  const theme = usePreferencesStore((state) => state.theme);
  const lang = usePreferencesStore((state) => state.lang);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const setLang = usePreferencesStore((state) => state.setLang);
  const shortcutsEnabled = usePreferencesStore((state) => state.shortcutsEnabled);
  const offline = useUiStore((state) => state.offline);
  const setOffline = useUiStore((state) => state.setOffline);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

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
    const timer = window.setTimeout(() => {
      void loadCommandPalette();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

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

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setHelpOpen(false);
        setSearchOpen(true);
        return;
      }

      if (!shortcutsEnabled || event.key !== '?') return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      setSearchOpen(false);
      setHelpOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcutsEnabled]);

  return (
    <div className={styles.shell}>
      <SkipLink />
      <RouteAnnouncer mainRef={mainRef} />
      <header className={styles.header}>
        <span className={styles.brand}>{t('app.title')}</span>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.searchTrigger}
            aria-label={`${t('search.open')} ${t('search.shortcut')}`}
            data-testid="search-trigger"
            onPointerEnter={() => void loadCommandPalette()}
            onFocus={() => void loadCommandPalette()}
            onClick={() => {
              setHelpOpen(false);
              setSearchOpen(true);
            }}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M10.5 10.5 14 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span className={styles.searchLabel}>{t('search.open')}</span>
            <kbd className={styles.searchKbd} aria-hidden="true">
              {t('search.shortcut')}
            </kbd>
          </button>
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
            className={styles.helpButton}
            aria-label={t('shortcuts.open')}
            data-testid="shortcuts-trigger"
            onClick={() => {
              setSearchOpen(false);
              setHelpOpen(true);
            }}
          >
            ?
          </button>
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
      <main ref={mainRef} id="main-content" className={styles.main} tabIndex={-1}>
        {children}
      </main>
      <ShortcutHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
      {searchOpen ? (
        <Suspense fallback={<PaletteLoading />}>
          <CommandPalette onClose={() => setSearchOpen(false)} />
        </Suspense>
      ) : null}
    </div>
  );
}
