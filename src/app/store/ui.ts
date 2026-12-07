import { create } from 'zustand';

export interface UiState {
  drawerOpen: boolean;
  offline: boolean;
}

export const useUiStore = create<UiState>(() => ({
  drawerOpen: false,
  offline: false,
}));
