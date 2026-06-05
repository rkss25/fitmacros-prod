import { beforeEach, describe, expect, it, vi } from 'vitest';

const ensureFirebaseSessionMock = vi.fn();
const markFirebaseSessionDegradedMock = vi.fn();
const reportErrorMock = vi.fn();

vi.mock('./sessionController', () => ({
  ensureFirebaseSession: ensureFirebaseSessionMock,
  markFirebaseSessionDegraded: markFirebaseSessionDegradedMock,
}));

vi.mock('../observability/errorReporter', () => ({
  reportError: reportErrorMock,
}));

vi.mock('../observability/logger', () => ({
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

vi.mock('../observability/performanceMetrics', () => ({
  trackPerformanceEvent: vi.fn(),
}));

vi.mock('../network/networkStatus', () => ({
  isOnline: vi.fn(() => true),
  waitForOnline: vi.fn(() => Promise.resolve({ online: true })),
}));

describe('operationRunner', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    ensureFirebaseSessionMock.mockResolvedValue({ status: 'firestore-ready' });
  });

  it('returns product-safe read success results', async () => {
    const { readWithFirebaseSession } = await import('./operationRunner');

    const result = await readWithFirebaseSession({
      uid: 'user_123',
      operationName: 'profile.getUserProfile',
      run: async () => ({ displayName: 'Ronel' }),
    });

    expect(result).toEqual({
      status: 'success',
      data: { displayName: 'Ronel' },
      reasonCode: '',
    });
    expect(ensureFirebaseSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'user_123',
        reason: 'profile.getUserProfile',
        force: false,
        forceRefreshToken: false,
      })
    );
  });

  it('returns missing for null read results by default', async () => {
    const { readWithFirebaseSession } = await import('./operationRunner');

    await expect(
      readWithFirebaseSession({
        uid: 'user_123',
        operationName: 'profile.initialOnboardingRecord',
        run: async () => null,
      })
    ).resolves.toEqual({
      status: 'missing',
      data: null,
      reasonCode: '',
    });
  });

  it('recovers session once before returning unavailable read results with stale data', async () => {
    const { readWithFirebaseSession } = await import('./operationRunner');
    const staleData = { baseline: 'cached' };
    const error = Object.assign(new Error('client is offline'), { code: 'unavailable' });

    const result = await readWithFirebaseSession({
      uid: 'user_123',
      operationName: 'profile.initialOnboardingRecord',
      staleDataPolicy: 'keep-last-known',
      lastKnownData: staleData,
      maxRetries: 1,
      retryDelayMs: 0,
      run: async () => {
        throw error;
      },
    });

    expect(result).toEqual({
      status: 'unavailable',
      data: staleData,
      reasonCode: 'data_layer_unavailable',
    });
    expect(markFirebaseSessionDegradedMock).toHaveBeenCalledWith(
      'data_layer_unavailable',
      expect.objectContaining({ uid: 'user_123', operationName: 'profile.initialOnboardingRecord' })
    );
    expect(ensureFirebaseSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'user_123',
        reason: 'profile.initialOnboardingRecord_retry',
        force: true,
        forceRefreshToken: true,
      })
    );
    expect(reportErrorMock).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        action: 'read_unavailable_after_session_recovery',
        operationName: 'profile.initialOnboardingRecord',
      })
    );
  });

  it('returns rejected read results for durable schema errors', async () => {
    const { readWithFirebaseSession } = await import('./operationRunner');
    const error = Object.assign(new Error('invalid shape'), { code: 'invalid-argument' });

    const result = await readWithFirebaseSession({
      uid: 'user_123',
      operationName: 'profile.initialOnboardingRecord',
      maxRetries: 1,
      run: async () => {
        throw error;
      },
    });

    expect(result).toEqual({
      status: 'rejected',
      data: null,
      reasonCode: 'data_layer_invalid_argument',
    });
  });

  it('returns product-safe write success results', async () => {
    const { writeWithFirebaseSession } = await import('./operationRunner');

    const result = await writeWithFirebaseSession({
      uid: 'user_123',
      operationName: 'dailyLog.quickLog',
      idempotencyKey: 'action_1',
      run: async () => ({ entryId: 'entry_1' }),
    });

    expect(result).toEqual({
      status: 'success',
      data: { entryId: 'entry_1' },
      reasonCode: '',
    });
  });

  it('returns already-applied write results when policy identifies an idempotent duplicate', async () => {
    const { writeWithFirebaseSession } = await import('./operationRunner');

    const result = await writeWithFirebaseSession({
      uid: 'user_123',
      operationName: 'dailyLog.quickLog',
      idempotencyKey: 'action_1',
      isAlreadyApplied: (writeResult) => writeResult?.duplicate === true,
      run: async () => ({ duplicate: true, entryId: 'entry_1' }),
    });

    expect(result).toEqual({
      status: 'already-applied',
      data: { duplicate: true, entryId: 'entry_1' },
      reasonCode: '',
    });
  });

  it('recovers session before retrying recoverable write failures', async () => {
    const { writeWithFirebaseSession } = await import('./operationRunner');
    let attempts = 0;

    const result = await writeWithFirebaseSession({
      uid: 'user_123',
      operationName: 'dailyLog.quickLog',
      idempotencyKey: 'action_2',
      maxRetries: 2,
      retryDelayMs: 0,
      run: async () => {
        attempts += 1;

        if (attempts === 1) {
          throw Object.assign(new Error('Missing or insufficient permissions.'), {
            code: 'permission-denied',
          });
        }

        return { entryId: 'entry_2' };
      },
    });

    expect(result).toEqual({
      status: 'success',
      data: { entryId: 'entry_2' },
      reasonCode: '',
    });
    expect(attempts).toBe(2);
    expect(markFirebaseSessionDegradedMock).toHaveBeenCalledWith(
      'data_layer_permission_denied',
      expect.objectContaining({ uid: 'user_123', operationName: 'dailyLog.quickLog' })
    );
    expect(ensureFirebaseSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'user_123',
        reason: 'dailyLog.quickLog_retry',
        force: true,
        forceRefreshToken: true,
      })
    );
  });

  it('returns rejected write results for durable validation failures without retrying', async () => {
    const { writeWithFirebaseSession } = await import('./operationRunner');
    let attempts = 0;

    const result = await writeWithFirebaseSession({
      uid: 'user_123',
      operationName: 'dailyLog.quickLog',
      idempotencyKey: 'action_bad',
      maxRetries: 3,
      retryDelayMs: 0,
      run: async () => {
        attempts += 1;
        throw Object.assign(new Error('invalid payload'), { code: 'invalid-argument' });
      },
    });

    expect(result).toEqual({
      status: 'rejected',
      data: null,
      reasonCode: 'data_layer_invalid_argument',
    });
    expect(attempts).toBe(1);
  });

  it('limits non-idempotent writes to a single attempt when required by policy', async () => {
    const { writeWithFirebaseSession } = await import('./operationRunner');
    let attempts = 0;

    const result = await writeWithFirebaseSession({
      uid: 'user_123',
      operationName: 'dailyLog.quickLog',
      requireIdempotencyForRetry: true,
      maxRetries: 3,
      retryDelayMs: 0,
      run: async () => {
        attempts += 1;
        throw Object.assign(new Error('client is offline'), { code: 'unavailable' });
      },
    });

    expect(result).toEqual({
      status: 'unavailable',
      data: null,
      reasonCode: 'data_layer_unavailable',
    });
    expect(attempts).toBe(1);
  });
});
