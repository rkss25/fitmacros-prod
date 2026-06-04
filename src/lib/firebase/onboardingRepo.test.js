import { beforeEach, describe, expect, it, vi } from 'vitest';

const getDocMock = vi.fn();
const setDocMock = vi.fn();
const ensureFirebaseSessionMock = vi.fn();
const markFirebaseSessionDegradedMock = vi.fn();

vi.mock('firebase/firestore/lite', () => ({
  doc: vi.fn((...parts) => ({ path: parts.join('/') })),
  getDoc: getDocMock,
  serverTimestamp: vi.fn(() => ({ __serverTimestamp: true })),
  setDoc: setDocMock,
}));

vi.mock('./client', () => ({
  db: {},
}));

vi.mock('./sessionController', () => ({
  ensureFirebaseSession: ensureFirebaseSessionMock,
  markFirebaseSessionDegraded: markFirebaseSessionDegradedMock,
}));

const {
  ONBOARDING_RECORD_READ_STATUS,
  getInitialOnboardingRecordResult,
  saveInitialOnboardingRecord,
} = await import('./onboardingRepo');

function buildSnapshot({ exists = true, data = {}, id = 'initial_profile' } = {}) {
  return {
    id,
    exists: () => exists,
    data: () => data,
  };
}

function buildValidRecord(overrides = {}) {
  return {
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
    ...overrides,
  };
}

describe('onboardingRepo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDocMock.mockReset();
    setDocMock.mockReset();
    ensureFirebaseSessionMock.mockResolvedValue({ status: 'firestore-ready' });
  });

  it('loads initial_profile through the Firebase operation runner contract', async () => {
    getDocMock.mockResolvedValueOnce(buildSnapshot({ data: buildValidRecord() }));

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.LOADED);
    expect(result.record).toMatchObject({
      id: 'initial_profile',
      displayName: 'Ronel',
      currentWeightKg: 82,
      targetWeightKg: 78,
      kcal: 2150,
    });
    expect(ensureFirebaseSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'user1',
        reason: 'profile.initial_onboarding_record',
        force: false,
        forceRefreshToken: false,
      })
    );
  });

  it('returns missing only when the document is actually absent', async () => {
    getDocMock.mockResolvedValueOnce(buildSnapshot({ exists: false }));

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.MISSING);
    expect(result.record).toBeNull();
  });

  it('returns failed instead of fake missing when the operation runner cannot recover the read', async () => {
    const error = new Error('Missing or insufficient permissions.');
    error.code = 'permission-denied';
    getDocMock.mockRejectedValue(error);

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.FAILED);
    expect(result.errorCode).toBe('data_layer_permission_denied');
    expect(result.record).toBeNull();
    expect(markFirebaseSessionDegradedMock).toHaveBeenCalledWith(
      'data_layer_permission_denied',
      expect.objectContaining({
        uid: 'user1',
        operationName: 'profile.initial_onboarding_record',
      })
    );
  });

  it('returns invalid when the record exists but cannot normalize safely', async () => {
    getDocMock.mockResolvedValueOnce(buildSnapshot({ data: null }));

    const result = await getInitialOnboardingRecordResult('user1');

    expect(result.status).toBe(ONBOARDING_RECORD_READ_STATUS.INVALID);
    expect(result.errorCode).toBe('invalid_shape');
    expect(result.record).toBeNull();
  });

  it('saves initial_profile through the Firebase operation runner contract', async () => {
    getDocMock.mockResolvedValueOnce(buildSnapshot({ exists: false }));
    setDocMock.mockResolvedValueOnce(undefined);

    const result = await saveInitialOnboardingRecord('user1', buildValidRecord());

    expect(result).toMatchObject({
      id: 'initial_profile',
      displayName: 'Ronel',
      currentWeightKg: 82,
      kcal: 2150,
    });
    expect(setDocMock).toHaveBeenCalledTimes(1);
    expect(ensureFirebaseSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'user1',
        reason: 'profile.save_initial_onboarding_record',
        force: false,
        forceRefreshToken: false,
      })
    );
  });

  it('treats an existing initial_profile as an already-applied idempotent write', async () => {
    getDocMock.mockResolvedValueOnce(buildSnapshot({ data: buildValidRecord({ kcal: 2200 }) }));

    const result = await saveInitialOnboardingRecord('user1', buildValidRecord());

    expect(result).toMatchObject({
      id: 'initial_profile',
      kcal: 2200,
    });
    expect(setDocMock).not.toHaveBeenCalled();
  });

  it('requires initial onboarding record writes to succeed', async () => {
    getDocMock.mockResolvedValue(buildSnapshot({ exists: false }));
    const error = new Error('Missing or insufficient permissions.');
    error.code = 'permission-denied';
    setDocMock.mockRejectedValue(error);

    await expect(saveInitialOnboardingRecord('user1', buildValidRecord())).rejects.toMatchObject({
      code: 'data_layer_permission_denied',
    });
  });
});
