import { create } from 'zustand';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'ended';
export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export interface PlaybackState {
  virtualTimeMs: number;
  status: PlaybackStatus;
  speed: PlaybackSpeed;
  inspectorOpen: boolean;
  activeStepId: string | null;
  stopAtMs: number | null;
  settleRemainingMs: number;
  settleTotalMs: number;
  seek: (timeMs: number, durationMs: number) => void;
  tick: (deltaMs: number, durationMs: number) => void;
  play: (durationMs: number) => void;
  playUntil: (targetMs: number, durationMs: number, settleMs?: number) => void;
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
  stopAtMs: null,
  settleRemainingMs: 0,
  settleTotalMs: 0,

  seek: (timeMs, durationMs) => {
    const clamped = Math.max(0, Math.min(timeMs, durationMs));
    const status =
      clamped >= durationMs ? 'ended' : get().status === 'ended' ? 'paused' : get().status;
    set({
      virtualTimeMs: clamped,
      status,
      stopAtMs: null,
      settleRemainingMs: 0,
      settleTotalMs: 0,
    });
  },

  tick: (deltaMs, durationMs) => {
    const state = get();
    if (state.status !== 'playing') return;

    if (state.stopAtMs !== null) {
      if (state.virtualTimeMs < state.stopAtMs) {
        const next = Math.min(state.virtualTimeMs + deltaMs, state.stopAtMs);
        const reached = next >= state.stopAtMs;
        set({
          virtualTimeMs: next,
          ...(reached && state.settleRemainingMs <= 0
            ? { stopAtMs: null, status: next >= durationMs ? 'ended' : 'paused' }
            : {}),
        });
        return;
      }

      if (state.settleRemainingMs > 0) {
        const remaining = Math.max(0, state.settleRemainingMs - deltaMs);
        set({
          settleRemainingMs: remaining,
          ...(remaining <= 0
            ? {
                status: state.virtualTimeMs >= durationMs ? 'ended' : 'paused',
                stopAtMs: null,
              }
            : {}),
        });
        return;
      }

      set({ status: 'paused', stopAtMs: null });
      return;
    }

    const next = Math.min(state.virtualTimeMs + deltaMs, durationMs);
    set({ virtualTimeMs: next, status: next >= durationMs ? 'ended' : state.status });
  },

  play: (durationMs) => {
    const state = get();
    const shouldRestart = state.status === 'ended' || state.virtualTimeMs >= durationMs;
    set({
      status: 'playing',
      virtualTimeMs: shouldRestart ? 0 : state.virtualTimeMs,
      inspectorOpen: false,
      ...(shouldRestart ? { stopAtMs: null, settleRemainingMs: 0, settleTotalMs: 0 } : {}),
    });
  },

  playUntil: (targetMs, durationMs, settleMs = 0) => {
    const state = get();
    const target = Math.max(0, Math.min(targetMs, durationMs));
    if (target <= state.virtualTimeMs) {
      set({
        virtualTimeMs: target,
        status: 'paused',
        stopAtMs: null,
        settleRemainingMs: 0,
        settleTotalMs: 0,
        inspectorOpen: false,
      });
      return;
    }
    set({
      status: 'playing',
      stopAtMs: target,
      settleRemainingMs: Math.max(0, settleMs),
      settleTotalMs: Math.max(0, settleMs),
      inspectorOpen: false,
    });
  },

  pause: () => set({ status: 'paused' }),
  replay: () =>
    set({
      virtualTimeMs: 0,
      status: 'playing',
      inspectorOpen: false,
      stopAtMs: null,
      settleRemainingMs: 0,
      settleTotalMs: 0,
    }),
  reset: () =>
    set({
      virtualTimeMs: 0,
      status: 'idle',
      inspectorOpen: false,
      activeStepId: null,
      stopAtMs: null,
      settleRemainingMs: 0,
      settleTotalMs: 0,
    }),
  setSpeed: (speed) => set({ speed }),
  openInspector: () => set({ inspectorOpen: true, status: 'paused' }),
  closeInspector: () => set({ inspectorOpen: false }),
  setActiveStep: (activeStepId) => set({ activeStepId }),
}));
