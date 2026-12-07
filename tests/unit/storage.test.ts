import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, DEFAULT_PROGRESS } from '../../src/domain/schemas';
import {
  PREFERENCES_KEY,
  PROGRESS_KEY,
  readPreferences,
  readProgress,
  resetProgress,
  writePreferences,
  writeProgress,
} from '../../src/lib/storage';

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns default preferences when storage is empty', () => {
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('returns default preferences for invalid JSON', () => {
    window.localStorage.setItem(PREFERENCES_KEY, '{not-json');
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('returns default preferences for an unsupported version', () => {
    window.localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ ...DEFAULT_PREFERENCES, version: 2 }),
    );
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('round-trips valid preferences', () => {
    const preferences = {
      ...DEFAULT_PREFERENCES,
      theme: 'dark' as const,
      lang: 'en' as const,
      speed: 1.5 as const,
    };

    writePreferences(preferences);
    expect(readPreferences()).toEqual(preferences);
  });

  it('round-trips progress and resets it', () => {
    const progress = {
      ...DEFAULT_PROGRESS,
      lastProtocolId: 'dns',
      protocols: {
        dns: {
          seenSteps: [0, 1],
          completed: false,
          lastStepIndex: 1,
          updatedAt: '2026-12-07T00:00:00.000Z',
        },
      },
    };

    writeProgress(progress);
    expect(readProgress()).toEqual(progress);

    resetProgress();
    expect(readProgress()).toEqual(DEFAULT_PROGRESS);
  });

  it('returns default progress for a corrupt progress entry', () => {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, protocols: [] }));
    expect(readProgress()).toEqual(DEFAULT_PROGRESS);
  });
});
