import { beforeEach, describe, expect, it, vi } from 'vitest';

const enableNetworkMock = vi.fn();
const getIdTokenMock = vi.fn();

vi.mock('firebase/firestore', () => ({
  enableNetwork: enableNetworkMock,
}));

vi.mock('./client', () => ({
  auth: {
    currentUser: {
      uid: 'user_123',
      getIdToken: getIdTokenMock,
    },
  },
  db: {},
}));

vi.mock('../observability/errorReporter', () => ({ reportError: vi.fn() }));

const {
  clearFirebaseSessionWarmupForTests,
  firebaseSessionWarmupConfig,
  warmAuthenticatedFirebaseSession,
} = await import('./sessionWarmupRepo');

describe('sessionWarmupRepo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-04T10:00:00Z'));
    vi.clearAllMocks();
    clearFirebaseSessionWarmupForTests();
    getIdTokenMock.mockResolvedValue('token');
    enableNetworkMock.mockResolvedValue(undefined);
  });

  it('records the warmup TTL only after token and network warmup succeed', async () => {
    await expect(warmAuthenticatedFirebaseSession('user_123')).resolves.toMatchObject({
      skipped: false,
      recovered: true,
    });
    await expect(warmAuthenticatedFirebaseSession('user_123')).resolves.toMatchObject({
      skipped: true,
    });

    expect(getIdTokenMock).toHaveBeenCalledTimes(1);
    expect(enableNetworkMock).toHaveBeenCalledTimes(1);
  });

  it('does not poison the full warmup TTL after a failed attempt', async () => {
    enableNetworkMock
      .mockRejectedValueOnce(Object.assign(new Error('client is offline'), { code: 'unavailable' }))
      .mockResolvedValueOnce(undefined);

    await expect(warmAuthenticatedFirebaseSession('user_123')).resolves.toMatchObject({
      skipped: false,
      error: true,
    });
    await expect(warmAuthenticatedFirebaseSession('user_123')).resolves.toMatchObject({
      skipped: true,
    });

    vi.setSystemTime(
      new Date(
        Date.now() + firebaseSessionWarmupConfig.authWarmupFailureRetryMs + 1
      )
    );

    await expect(warmAuthenticatedFirebaseSession('user_123')).resolves.toMatchObject({
      skipped: false,
      recovered: true,
    });

    expect(enableNetworkMock).toHaveBeenCalledTimes(2);
  });
});
