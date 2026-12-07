import { create } from 'zustand';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'ended';
export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export interface PlaybackState {
  virtualTimeMs: number;
  status: PlaybackStatus;
  speed: PlaybackSpeed;
  inspectorOpen: boolean;
  activeStepId: string | null;
  seek: (timeMs: number, durationMs: number) => void;
  play: (durationMs: number) => void;
  pause: () => void;
  replay: () => void;
  reset: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  openInspector: () => void;
  closeInspector: () => void;
  setActiveStep: (stepId: string | null) => void;
}

export const usePlaybackStore = create<PlaybackState>((set, get) => ({
  virtualTimeMs: 0,
  status: 'idle',
  speed: 1,
  inspectorOpen: false,
  activeStepId: null,

  seek: (timeMs, durationMs) => {
    const clamped = Math.max(0, Math.min(timeMs, durationMs));
    const status =
      clamped >= durationMs ? 'ended' : get().status === 'ended' ? 'paused' : get().status;
    set({ virtualTimeMs: clamped, status });
  },

  play: (durationMs) => {
    const state = get();
    const shouldRestart = state.status === 'ended' || state.virtualTimeMs >= durationMs;
    set({
      status: 'playing',
      virtualTimeMs: shouldRestart ? 0 : state.virtualTimeMs,
      inspectorOpen: false,
    });
  },

  pause: () => set({ status: 'paused' }),
  replay: () => set({ virtualTimeMs: 0, status: 'playing', inspectorOpen: false }),
  reset: () => set({ virtualTimeMs: 0, status: 'idle', inspectorOpen: false, activeStepId: null }),
  setSpeed: (speed) => set({ speed }),
  openInspector: () => set({ inspectorOpen: true, status: 'paused' }),
  closeInspector: () => set({ inspectorOpen: false }),
  setActiveStep: (activeStepId) => set({ activeStepId }),
}));
