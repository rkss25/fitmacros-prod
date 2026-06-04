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
  FIREBASE_SESSION_STATUS,
  ensureFirebaseSession,
  firebaseSessionControllerConfig,
  getFirebaseSessionState,
  markFirebaseAuthReady,
  markFirebaseSessionDegraded,
  requestFirebaseSessionRecovery,
  resetFirebaseSessionControllerForTests,
  startFirebaseSessionController,
  subscribeFirebaseSession,
} = await import('./sessionController');

function setNavigatorOnline(value) {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value,
  });
}

describe('sessionController', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-04T12:00:00Z'));
    vi.clearAllMocks();
    setNavigatorOnline(true);
    resetFirebaseSessionControllerForTests();
    getIdTokenMock.mockResolvedValue('token');
    enableNetworkMock.mockResolvedValue(undefined);
  });

  it('publishes first-class auth-ready state to subscribers', () => {
    const snapshots = [];
    const unsubscribe = subscribeFirebaseSession((state) => snapshots.push(state));

    markFirebaseAuthReady('user_123');

    unsubscribe();

    expect(snapshots[0]).toMatchObject({ status: FIREBASE_SESSION_STATUS.starting });
    expect(snapshots.at(-1)).toMatchObject({
      status: FIREBASE_SESSION_STATUS.authReady,
      uid: 'user_123',
      reasonCode: 'session_auth_ready',
    });
  });

  it('warms token and Firestore network before marking firestore-ready', async () => {
    await expect(ensureFirebaseSession({ uid: 'user_123', reason: 'unit_test' })).resolves.toMatchObject({
      status: FIREBASE_SESSION_STATUS.firestoreReady,
      recovered: true,
    });

    expect(getIdTokenMock).toHaveBeenCalledWith(false);
    expect(enableNetworkMock).toHaveBeenCalledTimes(1);
    expect(getFirebaseSessionState()).toMatchObject({
      status: FIREBASE_SESSION_STATUS.firestoreReady,
      uid: 'user_123',
      retryAttempt: 0,
      nextRetryDelayMs: 0,
    });
  });

  it('does not repeat successful warmup while the success TTL is valid', async () => {
    await ensureFirebaseSession({ uid: 'user_123', reason: 'first' });
    await expect(ensureFirebaseSession({ uid: 'user_123', reason: 'second' })).resolves.toMatchObject({
      skipped: true,
    });

    expect(getIdTokenMock).toHaveBeenCalledTimes(1);
    expect(enableNetworkMock).toHaveBeenCalledTimes(1);
  });

  it('marks degraded on failed warmup without poisoning the success TTL', async () => {
    enableNetworkMock
      .mockRejectedValueOnce(Object.assign(new Error('client is offline'), { code: 'unavailable' }))
      .mockResolvedValueOnce(undefined);

    await expect(ensureFirebaseSession({ uid: 'user_123', reason: 'first' })).resolves.toMatchObject({
      status: FIREBASE_SESSION_STATUS.degraded,
      error: true,
      reasonCode: 'data_layer_unavailable',
    });
    expect(getFirebaseSessionState()).toMatchObject({
      status: FIREBASE_SESSION_STATUS.degraded,
      retryAttempt: 1,
      nextRetryDelayMs: firebaseSessionControllerConfig.recoveryDelaysMs[0],
    });

    await expect(ensureFirebaseSession({ uid: 'user_123', reason: 'blocked_by_short_failure_ttl' })).resolves.toMatchObject({
      skipped: true,
    });

    vi.setSystemTime(
      new Date(Date.now() + firebaseSessionControllerConfig.authWarmupFailureRetryMs + 1)
    );

    await expect(ensureFirebaseSession({ uid: 'user_123', reason: 'retry' })).resolves.toMatchObject({
      status: FIREBASE_SESSION_STATUS.firestoreReady,
      recovered: true,
    });
    expect(enableNetworkMock).toHaveBeenCalledTimes(2);
  });

  it('schedules recovery requests using the shared retry budget', () => {
    markFirebaseAuthReady('user_123');
    markFirebaseSessionDegraded('data_layer_unavailable', { uid: 'user_123' });

    expect(requestFirebaseSessionRecovery({ uid: 'user_123', reason: 'scheduled_test' })).toMatchObject({
      scheduled: true,
      delayMs: firebaseSessionControllerConfig.recoveryDelaysMs[0],
    });

    expect(getFirebaseSessionState()).toMatchObject({
      status: FIREBASE_SESSION_STATUS.recovering,
      nextRetryDelayMs: firebaseSessionControllerConfig.recoveryDelaysMs[0],
    });
  });

  it('tracks offline and recovers on browser online lifecycle events', async () => {
    markFirebaseAuthReady('user_123');
    startFirebaseSessionController();

    setNavigatorOnline(false);
    window.dispatchEvent(new Event('offline'));
    expect(getFirebaseSessionState()).toMatchObject({
      status: FIREBASE_SESSION_STATUS.offline,
      reasonCode: 'session_browser_offline',
    });

    setNavigatorOnline(true);
    window.dispatchEvent(new Event('online'));

    await Promise.resolve();
    await Promise.resolve();

    expect(getFirebaseSessionState()).toMatchObject({
      status: FIREBASE_SESSION_STATUS.firestoreReady,
    });
    expect(enableNetworkMock).toHaveBeenCalledTimes(1);
  });
});
