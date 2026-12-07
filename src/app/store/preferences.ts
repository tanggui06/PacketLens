import { create } from 'zustand';
import { DEFAULT_PREFERENCES, type PreferencesV1 } from '../../domain/schemas';

export const usePreferencesStore = create<PreferencesV1>(() => ({
  ...DEFAULT_PREFERENCES,
}));
