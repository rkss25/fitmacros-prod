import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../stores/uiStore', () => ({
  resetUiStoreToSafeState: vi.fn(),
}));

vi.mock('../../stores/onboardingStore', () => ({
  resetOnboardingStoreToSafeState: vi.fn(),
}));

vi.mock('../../stores/runtimeStore', () => ({
  resetRuntimeStoreToSafeState: vi.fn(),
}));

const clearBrainMemoryMock = vi.fn();
vi.mock('../../stores/brainMemoryStore', () => ({
  useBrainMemoryStore: {
    getState: () => ({ clearBrainMemory: clearBrainMemoryMock }),
  },
}));

import {
  clearApprovedPersistedState,
  executeSafeLocalRecoveryReset,
  getRecoveryAttemptCount,
  getRecoverySessionStorageKey,
  getSafeRecoveryStorageKeys,
  registerRecoveryFailure,
} from './recovery';
import { recoveryReasonCodes } from './recoveryReasonCodes';

function createMockStorage() {
  const store = new Map();

  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

describe('runtime recovery', () => {
  afterEach(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.clear();
      window.sessionStorage.clear();
    }
  });

  it('tracks repeated failures in session storage by reason code', () => {
    const sessionStorage = createMockStorage();

    expect(
      registerRecoveryFailure(recoveryReasonCodes.unrecoverableStartupError, {
        storage: sessionStorage,
      })
    ).toBe(1);
    expect(
      registerRecoveryFailure(recoveryReasonCodes.unrecoverableStartupError, {
        storage: sessionStorage,
      })
    ).toBe(2);

    expect(
      getRecoveryAttemptCount(recoveryReasonCodes.unrecoverableStartupError, {
        storage: sessionStorage,
      })
    ).toBe(2);
    expect(sessionStorage.getItem(getRecoverySessionStorageKey())).toContain(
      recoveryReasonCodes.unrecoverableStartupError
    );
  });

  it('only clears allowlisted local keys during approved recovery reset', () => {
    const storage = createMockStorage();
    storage.setItem('theme', 'dark');
    storage.setItem('dashboard-log-expanded', 'true');
    storage.setItem('fitmacros.quickLog.recentExpanded', 'false');
    storage.setItem('fitmacros:onboarding-draft:user-123', '{"version":4}');
    storage.setItem('firebase:authUser:abc', 'keep-me');

    const { clearedKeys } = clearApprovedPersistedState({
      userId: 'user-123',
      storage,
    });

    expect(clearedKeys).toEqual(
      expect.arrayContaining([
        'theme',
        'dashboard-log-expanded',
        'fitmacros.quickLog.recentExpanded',
        'fitmacros:onboarding-draft:user-123',
      ])
    );
    expect(storage.getItem('firebase:authUser:abc')).toBe('keep-me');
  });

  it('safe recovery key registry excludes auth and billing keys', () => {
    const keys = getSafeRecoveryStorageKeys({ userId: 'abc' });

    expect(keys).toContain('fitmacros:onboarding-draft:abc');
    expect(keys.some((key) => key.includes('firebase:auth'))).toBe(false);
    expect(keys.some((key) => key.includes('entitlement'))).toBe(false);
  });

  it('reset execution clears runtime session tracking and approved local state', async () => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem('theme', 'dark');
    window.localStorage.setItem('firebase:authUser:abc', 'keep-me');
    window.sessionStorage.setItem(
      getRecoverySessionStorageKey(),
      JSON.stringify({ attemptsByReason: { bootstrap_payload_invalid: 2 } })
    );

    const result = await executeSafeLocalRecoveryReset({ userId: 'abc' });

    expect(result.clearedKeys).toContain('theme');
    expect(window.localStorage.getItem('theme')).toBeNull();
    expect(window.localStorage.getItem('firebase:authUser:abc')).toBe('keep-me');
    expect(window.sessionStorage.getItem(getRecoverySessionStorageKey())).toBeNull();
    expect(clearBrainMemoryMock).toHaveBeenCalledTimes(1);
  });
});
