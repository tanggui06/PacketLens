import { usePreferencesStore } from '../../src/app/store/preferences';
import { DEFAULT_PREFERENCES } from '../../src/domain/schemas';
import { resolveInitialLanguage } from '../../src/lib/preferences';
import { PREFERENCES_KEY, readPreferences } from '../../src/lib/storage';

describe('preferences', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePreferencesStore.setState({ ...DEFAULT_PREFERENCES });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses a stored language before the browser language', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('zh-CN');
    window.localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ ...DEFAULT_PREFERENCES, lang: 'en' }),
    );

    expect(resolveInitialLanguage()).toBe('en');
  });

  it('uses the browser language when no preference is stored', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US');
    expect(resolveInitialLanguage()).toBe('en');
  });

  it('falls back to Chinese for unsupported browser languages', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('fr-FR');
    expect(resolveInitialLanguage()).toBe('zh');
  });

  it('ignores corrupt stored preferences', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
    window.localStorage.setItem(PREFERENCES_KEY, '{not-json');

    expect(resolveInitialLanguage()).toBe('en');
  });

  it('persists theme, language, and sidebar changes', () => {
    usePreferencesStore.getState().setTheme('dark');
    usePreferencesStore.getState().setLang('en');
    usePreferencesStore.getState().setSidebarOpen(false);

    expect(readPreferences()).toMatchObject({
      theme: 'dark',
      lang: 'en',
      sidebarOpen: false,
    });
  });

  it('defaults missing shortcut settings to enabled and persists changes', () => {
    const stored: Record<string, unknown> = { ...DEFAULT_PREFERENCES };
    delete stored.shortcutsEnabled;
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(stored));

    expect(readPreferences().shortcutsEnabled).toBe(true);

    usePreferencesStore.getState().setShortcutsEnabled(false);
    expect(readPreferences().shortcutsEnabled).toBe(false);
  });
});
