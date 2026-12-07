import { create } from 'zustand';
import { DEFAULT_PROGRESS, type ProgressV1, type ProtocolProgressV1 } from '../../domain/schemas';
import { readProgress, writeProgress } from '../../lib/storage';

export interface ProgressStore extends ProgressV1 {
  markSeen: (protocolId: string, stepIndex: number) => void;
  setLastProtocol: (protocolId: string) => void;
  setLastStep: (protocolId: string, stepIndex: number) => void;
  markCompleted: (protocolId: string) => void;
  resetProtocol: (protocolId: string) => void;
  resetAll: () => void;
}

function timestamp(): string {
  return new Date().toISOString();
}

function emptyEntry(): ProtocolProgressV1 {
  return {
    seenSteps: [],
    completed: false,
    updatedAt: timestamp(),
  };
}

function withEntry(
  state: ProgressV1,
  protocolId: string,
  update: (entry: ProtocolProgressV1) => ProtocolProgressV1,
): ProgressV1 {
  const current = state.protocols[protocolId] ?? emptyEntry();
  return {
    ...state,
    lastProtocolId: protocolId,
    protocols: {
      ...state.protocols,
      [protocolId]: {
        ...update(current),
        updatedAt: timestamp(),
      },
    },
  };
}

const initial = readProgress();

export const useProgressStore = create<ProgressStore>((set, get) => ({
  ...initial,
  protocols: { ...initial.protocols },

  markSeen: (protocolId, stepIndex) => {
    const next = withEntry(get(), protocolId, (entry) => ({
      ...entry,
      seenSteps: [...new Set([...entry.seenSteps, stepIndex])].sort((a, b) => a - b),
    }));
    writeProgress(next);
    set(next);
  },

  setLastProtocol: (protocolId) => {
    const next: ProgressV1 = {
      ...get(),
      lastProtocolId: protocolId,
    };
    writeProgress(next);
    set(next);
  },

  setLastStep: (protocolId, stepIndex) => {
    const next = withEntry(get(), protocolId, (entry) => ({
      ...entry,
      lastStepIndex: stepIndex,
    }));
    writeProgress(next);
    set(next);
  },

  markCompleted: (protocolId) => {
    const next = withEntry(get(), protocolId, (entry) => ({
      ...entry,
      completed: true,
    }));
    writeProgress(next);
    set(next);
  },

  resetProtocol: (protocolId) => {
    const next: ProgressV1 = {
      ...get(),
      protocols: {
        ...get().protocols,
        [protocolId]: emptyEntry(),
      },
    };
    writeProgress(next);
    set(next);
  },

  resetAll: () => {
    const next: ProgressV1 = {
      ...DEFAULT_PROGRESS,
      protocols: {},
    };
    writeProgress(next);
    set(next);
  },
}));
