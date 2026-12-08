import { create } from 'zustand';
import type { PreferencesV1 } from '../../domain/schemas';
import { readPreferences, writePreferences } from '../../lib/storage';
import type { Language, Theme } from '../../lib/preferences';

export interface PreferencesStore extends PreferencesV1 {
  setTheme: (theme: Theme) => void;
  setLang: (lang: Language) => void;
  setSidebarOpen: (open: boolean) => void;
  setShortcutsEnabled: (enabled: boolean) => void;
}

function toPreferences(state: PreferencesStore): PreferencesV1 {
  return {
    version: 1,
    theme: state.theme,
    lang: state.lang,
    view: state.view,
    sidebarOpen: state.sidebarOpen,
    speed: state.speed,
    shortcutsEnabled: state.shortcutsEnabled,
  };
}

const initial = readPreferences();

export const usePreferencesStore = create<PreferencesStore>((set, get) => ({
  ...initial,
  setTheme: (theme) => {
    writePreferences({ ...toPreferences(get()), theme });
    set({ theme });
  },
  setLang: (lang) => {
    writePreferences({ ...toPreferences(get()), lang });
    set({ lang });
  },
  setSidebarOpen: (sidebarOpen) => {
    writePreferences({ ...toPreferences(get()), sidebarOpen });
    set({ sidebarOpen });
  },
  setShortcutsEnabled: (shortcutsEnabled) => {
    writePreferences({ ...toPreferences(get()), shortcutsEnabled });
    set({ shortcutsEnabled });
  },
}));
