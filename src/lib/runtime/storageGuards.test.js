import { beforeEach, describe, expect, it, vi } from 'vitest';

const reportErrorMock = vi.fn();

vi.mock('../observability/errorReporter', () => ({
  reportError: (...args) => reportErrorMock(...args),
}));

import {
  safeReadStoredJson,
  safeReadStoredValue,
  safeRemoveStoredValue,
  safeWriteStoredJson,
  safeWriteStoredValue,
} from './storageGuards';
import {
  isValidOnboardingDraftPayload,
  isValidTheme,
  sanitizeOnboardingDraftPayload,
} from './stateValidation';

function createStorage() {
  const map = new Map();

  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    dump: () => new Map(map),
  };
}

describe('storageGuards', () => {
  beforeEach(() => {
    reportErrorMock.mockReset();
  });

  it('returns the fallback and clears invalid primitive persisted values', () => {
    const storage = createStorage();
    storage.setItem('theme', 'midnight');

    const value = safeReadStoredValue('theme', {
      storage,
      fallback: 'dark',
      validate: isValidTheme,
    });

    expect(value).toBe('dark');
    expect(storage.getItem('theme')).toBeNull();
    expect(reportErrorMock).toHaveBeenCalledTimes(1);
  });

  it('sanitizes valid onboarding draft payloads during hydration', () => {
    const storage = createStorage();
    storage.setItem(
      'fitmacros-onboarding-draft-v1',
      JSON.stringify({
        onboardingStep: '2',
        onboardingDraftProfile: {
          name: ' Ronel ',
          sex: 'MALE',
          activityLevel: 'ACTIVE',
          goal: 'GAIN',
        },
        onboardingDraftTargets: {
          kcal: 2200,
        },
        onboardingIntroSeen: 'true',
        onboardingReportRecordId: 101,
        onboardingCompletedAt: 20260328,
      })
    );

    const value = safeReadStoredJson('fitmacros-onboarding-draft-v1', {
      storage,
      fallback: null,
      sanitize: sanitizeOnboardingDraftPayload,
      validate: isValidOnboardingDraftPayload,
    });

    expect(value.onboardingStep).toBe(2);
    expect(value.onboardingDraftProfile.name).toBe('Ronel');
    expect(value.onboardingDraftProfile.sex).toBe('male');
    expect(value.onboardingDraftProfile.activityLevel).toBe('active');
    expect(value.onboardingDraftProfile.goal).toBe('gain');
    expect(value.onboardingDraftTargets.kcal).toBe('2200');
    expect(value.onboardingIntroSeen).toBe(true);
    expect(value.onboardingReportRecordId).toBe('101');
    expect(value.onboardingCompletedAt).toBe('20260328');
    expect(reportErrorMock).not.toHaveBeenCalled();
  });

  it('writes and removes persisted values safely', () => {
    const storage = createStorage();

    expect(safeWriteStoredValue('theme', 'dark', { storage })).toBe(true);
    expect(safeWriteStoredJson('draft', { ok: true }, { storage })).toBe(true);
    expect(storage.getItem('theme')).toBe('dark');
    expect(storage.getItem('draft')).toBe('{"ok":true}');
    expect(safeRemoveStoredValue('theme', { storage })).toBe(true);
    expect(storage.getItem('theme')).toBeNull();
  });
});
