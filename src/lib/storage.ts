import type { ZodType } from 'zod';
import {
  DEFAULT_PREFERENCES,
  DEFAULT_PROGRESS,
  PreferencesV1Schema,
  ProgressV1Schema,
  type PreferencesV1,
  type ProgressV1,
} from '../domain/schemas';

export const PREFERENCES_KEY = 'packetlens:preferences:v1';
export const PROGRESS_KEY = 'packetlens:progress:v1';

function readStored<T>(key: string, schema: ZodType<T>, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }

    const parsed: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsed);
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

function writeStored(key: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, quota); callers get a safe no-op.
  }
}

export function readPreferences(): PreferencesV1 {
  return readStored(PREFERENCES_KEY, PreferencesV1Schema, DEFAULT_PREFERENCES);
}

export function writePreferences(preferences: PreferencesV1): void {
  writeStored(PREFERENCES_KEY, preferences);
}

export function readProgress(): ProgressV1 {
  return readStored(PROGRESS_KEY, ProgressV1Schema, DEFAULT_PROGRESS);
}

export function writeProgress(progress: ProgressV1): void {
  writeStored(PROGRESS_KEY, progress);
}

export function resetProgress(): void {
  writeStored(PROGRESS_KEY, DEFAULT_PROGRESS);
}
