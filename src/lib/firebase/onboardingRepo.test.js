import { beforeEach, describe, expect, it, vi } from 'vitest';

const getDocMock = vi.fn();
const setDocMock = vi.fn();

vi.mock('firebase/firestore', () => ({
  doc: vi.fn((...parts) => ({ path: parts.join('/') })),
  getDoc: getDocMock,
  serverTimestamp: vi.fn(() => ({ __serverTimestamp: true })),
  setDoc: setDocMock,
}));

vi.mock('./client', () => ({
  db: {},
}));

const {
  ONBOARDING_RECORD_READ_STATUS,
  getInitialOnboardingRecordResult,
  saveInitialOnboardingRecord,
} = await import('./onboardingRepo');

describe('onboardingRepo', () => {
  beforeEach(() => {
    getDocMock.mockReset();
    setDocMock.mockReset();
  });

  it('returns a loaded result when initial_profile exists and normalizes correctly', async () => {
    getDocMock.mockResolvedValueOnce({
      id: 'initial_profile',
      exists: () => true,
      data: () => ({
        startDate: '2026-06-04',
        displayName: 'Ronel',
        sex: 'male',
        dateOfBirth: '1990-05-15',
        heightCm: 180,
        currentWeightKg: 82,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'lose',
        age: 35,
        bmr: 1800,
        tdee: 2500,
        kcal: 2150,
        proteinG: 170,
        carbsG: 210,
        fatG: 65,
        schemaVersion: 1,
        writeScope: 'onboarding_record',
      }),
    });

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.LOADED);
    expect(result.record).toMatchObject({
      id: 'initial_profile',
      displayName: 'Ronel',
      currentWeightKg: 82,
      targetWeightKg: 78,
      kcal: 2150,
    });
  });

  it('returns missing only when the document is actually absent', async () => {
    getDocMock.mockResolvedValueOnce({
      exists: () => false,
    });

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.MISSING);
    expect(result.record).toBeNull();
  });

  it('returns failed instead of fake missing when Firestore read fails', async () => {
    const error = new Error('Missing or insufficient permissions.');
    error.code = 'permission-denied';
    getDocMock.mockRejectedValueOnce(error);

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.FAILED);
    expect(result.errorCode).toBe('permission-denied');
    expect(result.record).toBeNull();
  });

  it('requires initial onboarding record writes to succeed', async () => {
    getDocMock.mockResolvedValueOnce({
      exists: () => false,
    });
    setDocMock.mockRejectedValueOnce(new Error('permission denied'));

    await expect(
      saveInitialOnboardingRecord('user1', {
        startDate: '2026-06-04',
        displayName: 'Ronel',
        sex: 'male',
        dateOfBirth: '1990-05-15',
        heightCm: 180,
        currentWeightKg: 82,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'lose',
        age: 35,
        bmr: 1800,
        tdee: 2500,
        kcal: 2150,
        proteinG: 170,
        carbsG: 210,
        fatG: 65,
      })
    ).rejects.toThrow();
  });
});
