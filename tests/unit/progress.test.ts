import { beforeEach, describe, expect, it } from 'vitest';
import { useProgressStore } from '../../src/app/store/progress';
import { PROGRESS_KEY } from '../../src/lib/storage';

describe('progress store', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useProgressStore.getState().resetAll();
  });

  it('records seen steps without duplicates', () => {
    useProgressStore.getState().markSeen('dns', 2);
    useProgressStore.getState().markSeen('dns', 0);
    useProgressStore.getState().markSeen('dns', 2);

    expect(useProgressStore.getState().protocols.dns?.seenSteps).toEqual([0, 2]);
    expect(window.localStorage.getItem(PROGRESS_KEY)).toContain('"dns"');
  });

  it('records the last step and completion', () => {
    useProgressStore.getState().setLastStep('dns', 3);
    useProgressStore.getState().markCompleted('dns');

    expect(useProgressStore.getState().lastProtocolId).toBe('dns');
    expect(useProgressStore.getState().protocols.dns?.lastStepIndex).toBe(3);
    expect(useProgressStore.getState().protocols.dns?.completed).toBe(true);
  });

  it('resets one protocol without disturbing others', () => {
    useProgressStore.getState().markSeen('dns', 1);
    useProgressStore.getState().markSeen('tcp', 2);
    useProgressStore.getState().resetProtocol('dns');

    expect(useProgressStore.getState().protocols.dns?.seenSteps).toEqual([]);
    expect(useProgressStore.getState().protocols.tcp?.seenSteps).toEqual([2]);
  });
});
