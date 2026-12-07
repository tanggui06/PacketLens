import { create } from 'zustand';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'ended';
export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export interface PlaybackState {
  virtualTimeMs: number;
  status: PlaybackStatus;
  speed: PlaybackSpeed;
  inspectorOpen: boolean;
  activeStepId: string | null;
}

export const usePlaybackStore = create<PlaybackState>(() => ({
  virtualTimeMs: 0,
  status: 'idle',
  speed: 1,
  inspectorOpen: false,
  activeStepId: null,
}));
