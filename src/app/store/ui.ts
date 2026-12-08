import { create } from 'zustand';

export interface UiState {
  drawerOpen: boolean;
  offline: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  setOffline: (offline: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  drawerOpen: false,
  offline: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
  setOffline: (offline) => set({ offline }),
}));
