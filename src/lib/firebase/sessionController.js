import { auth, db } from './client';
import { reportError } from '../observability/errorReporter';
import { getDataLayerReasonCode } from '../runtime/dataLayerErrors';

export const FIREBASE_SESSION_STATUS = Object.freeze({
  starting: 'starting',
  authReady: 'auth-ready',
  firestoreReady: 'firestore-ready',
  degraded: 'degraded',
  recovering: 'recovering',
  offline: 'offline',
});

const AUTH_WARMUP_TTL_MS = 10 * 60 * 1000;
const AUTH_WARMUP_FAILURE_RETRY_MS = 15 * 1000;
const SESSION_RECOVERY_DELAYS_MS = [1500, 5000, 15000, 30000];
const MAX_DIAGNOSTICS = 20;

let lastSuccessfulWarmupByUid = new Map();
let lastFailedWarmupByUid = new Map();
let retryAttemptByUid = new Map();
let listeners = new Set();
let lifecycleStarted = false;
let onlineUnsubscribe = null;
let visibilityUnsubscribe = null;
let recoveryTimer = null;

function now() {
  return Date.now();
}

function getNavigatorOnline() {
  if (typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean') {
    return true;
  }

  return navigator.onLine;
}

function buildInitialState() {
  return Object.freeze({
    status: FIREBASE_SESSION_STATUS.starting,
    uid: '',
    reasonCode: 'session_starting',
    lastChangedAt: now(),
    lastSuccessfulWarmupAt: 0,
    lastFailureAt: 0,
    retryAttempt: 0,
    nextRetryDelayMs: 0,
    isOnline: getNavigatorOnline(),
    diagnostics: [],
  });
}

let sessionState = buildInitialState();

function sanitizeDiagnosticDetails(details = {}) {
  const safeDetails = {};

  for (const [key, value] of Object.entries(details || {})) {
    if (value == null) continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      safeDetails[key] = value;
    }
  }

  return safeDetails;
}

function appendDiagnostic(event, details = {}) {
  const diagnostic = Object.freeze({
    event,
    at: now(),
    ...sanitizeDiagnosticDetails(details),
  });

  return Object.freeze([diagnostic, ...sessionState.diagnostics].slice(0, MAX_DIAGNOSTICS));
}

function emitState() {
  for (const listener of listeners) {
    try {
      listener(sessionState);
    } catch (error) {
      reportError(error, {
        area: 'firebase_session',
        action: 'session_listener_failed',
      });
    }
  }
}

function updateSessionState(partial = {}, diagnosticEvent = '', diagnosticDetails = {}) {
  const nextState = Object.freeze({
    ...sessionState,
    ...partial,
    isOnline: typeof partial.isOnline === 'boolean' ? partial.isOnline : getNavigatorOnline(),
    lastChangedAt: now(),
    diagnostics: diagnosticEvent
      ? appendDiagnostic(diagnosticEvent, diagnosticDetails)
      : sessionState.diagnostics,
  });

  sessionState = nextState;
  emitState();
  return sessionState;
}

function getRetryAttempt(uid) {
  return Number(retryAttemptByUid.get(uid) || 0);
}

function getNextRetryDelayMs(uid) {
  const completedFailures = getRetryAttempt(uid);
  const attemptIndex = Math.min(Math.max(completedFailures - 1, 0), SESSION_RECOVERY_DELAYS_MS.length - 1);
  return SESSION_RECOVERY_DELAYS_MS[attemptIndex] || SESSION_RECOVERY_DELAYS_MS[0];
}

function shouldSkipRecentWarmup(uid, { force = false } = {}) {
  if (force) {
    return false;
  }

  const lastSuccessAt = Number(lastSuccessfulWarmupByUid.get(uid) || 0);
  if (lastSuccessAt > 0 && now() - lastSuccessAt < AUTH_WARMUP_TTL_MS) {
    return true;
  }

  const lastFailureAt = Number(lastFailedWarmupByUid.get(uid) || 0);
  return lastFailureAt > 0 && now() - lastFailureAt < AUTH_WARMUP_FAILURE_RETRY_MS;
}

function normalizeReason(reason) {
  return String(reason || 'firebase_session')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'firebase_session';
}

function buildReasonCode(prefix, reason) {
  return `${prefix}_${normalizeReason(reason)}`;
}

function clearScheduledRecoveryTimer() {
  if (recoveryTimer && typeof window !== 'undefined') {
    window.clearTimeout(recoveryTimer);
  }

  recoveryTimer = null;
}

export function getFirebaseSessionState() {
  return sessionState;
}

export function subscribeFirebaseSession(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  listeners.add(listener);
  listener(sessionState);

  return () => {
    listeners.delete(listener);
  };
}

export function markFirebaseAuthReady(uid = '', details = {}) {
  const safeUid = String(uid || '').trim();
  retryAttemptByUid.delete(safeUid);

  return updateSessionState({
    status: FIREBASE_SESSION_STATUS.authReady,
    uid: safeUid,
    reasonCode: safeUid ? 'session_auth_ready' : 'session_guest_ready',
    retryAttempt: 0,
    nextRetryDelayMs: 0,
  }, 'auth_ready', {
    uid: safeUid,
    ...details,
  });
}

export function markFirebaseSessionStarting(reason = 'starting') {
  return updateSessionState({
    status: FIREBASE_SESSION_STATUS.starting,
    reasonCode: buildReasonCode('session_starting', reason),
    retryAttempt: 0,
    nextRetryDelayMs: 0,
  }, 'session_starting', { reason });
}

export function markFirebaseSessionDegraded(reasonCode = 'data_layer_failure', details = {}) {
  const safeUid = String(details?.uid || sessionState.uid || '').trim();
  const retryAttempt = safeUid ? getRetryAttempt(safeUid) : sessionState.retryAttempt;

  return updateSessionState({
    status: FIREBASE_SESSION_STATUS.degraded,
    uid: safeUid || sessionState.uid,
    reasonCode: reasonCode || 'data_layer_failure',
    lastFailureAt: now(),
    retryAttempt,
    nextRetryDelayMs: safeUid ? getNextRetryDelayMs(safeUid) : 0,
  }, 'session_degraded', {
    uid: safeUid,
    reasonCode,
    ...details,
  });
}

export async function ensureFirebaseSession(options = {}) {
  const uid = String(options?.uid || sessionState.uid || '').trim();
  const reason = normalizeReason(options?.reason || 'ensure_session');
  const force = Boolean(options?.force);
  const forceRefreshToken = Boolean(options?.forceRefreshToken);

  if (!uid) {
    markFirebaseAuthReady('', { reason });
    return { status: FIREBASE_SESSION_STATUS.authReady, skipped: true, reasonCode: 'session_guest_ready' };
  }

  if (!getNavigatorOnline()) {
    const reasonCode = 'session_offline';
    updateSessionState({
      status: FIREBASE_SESSION_STATUS.offline,
      uid,
      reasonCode,
      retryAttempt: getRetryAttempt(uid),
      nextRetryDelayMs: getNextRetryDelayMs(uid),
    }, 'session_offline', { uid, reason });
    return { status: FIREBASE_SESSION_STATUS.offline, skipped: false, error: true, reasonCode };
  }

  if (shouldSkipRecentWarmup(uid, { force })) {
    return {
      status: sessionState.status,
      skipped: true,
      reasonCode: sessionState.reasonCode || 'session_recent_warmup',
    };
  }

  updateSessionState({
    status: FIREBASE_SESSION_STATUS.recovering,
    uid,
    reasonCode: buildReasonCode('session_recovering', reason),
    retryAttempt: getRetryAttempt(uid),
    nextRetryDelayMs: getNextRetryDelayMs(uid),
  }, 'session_recovery_started', { uid, reason, force, forceRefreshToken });

  try {
    const currentUser = auth.currentUser;

    if (currentUser?.uid === uid && typeof currentUser.getIdToken === 'function') {
      await currentUser.getIdToken(forceRefreshToken);
    }

    // Firestore Lite does not expose the watch/offline network toggle used by
    // the full SDK. Session readiness now verifies Auth token readiness only;
    // per-operation reads/writes perform the actual transport check through
    // the operation runner.

    const successAt = now();
    lastSuccessfulWarmupByUid.set(uid, successAt);
    lastFailedWarmupByUid.delete(uid);
    retryAttemptByUid.delete(uid);

    updateSessionState({
      status: FIREBASE_SESSION_STATUS.firestoreReady,
      uid,
      reasonCode: buildReasonCode('session_ready', reason),
      lastSuccessfulWarmupAt: successAt,
      lastFailureAt: 0,
      retryAttempt: 0,
      nextRetryDelayMs: 0,
    }, 'session_ready', { uid, reason });

    return {
      status: FIREBASE_SESSION_STATUS.firestoreReady,
      skipped: false,
      recovered: true,
      reasonCode: buildReasonCode('session_ready', reason),
    };
  } catch (error) {
    const failureAt = now();
    const reasonCode = getDataLayerReasonCode(error) || buildReasonCode('session_failed', reason);
    const nextAttempt = getRetryAttempt(uid) + 1;
    lastFailedWarmupByUid.set(uid, failureAt);
    retryAttemptByUid.set(uid, nextAttempt);

    reportError(error, {
      area: 'firebase_session',
      action: 'ensure_firebase_session',
      reason,
      reasonCode,
    });

    updateSessionState({
      status: FIREBASE_SESSION_STATUS.degraded,
      uid,
      reasonCode,
      lastFailureAt: failureAt,
      retryAttempt: nextAttempt,
      nextRetryDelayMs: getNextRetryDelayMs(uid),
    }, 'session_recovery_failed', { uid, reason, reasonCode });

    return {
      status: FIREBASE_SESSION_STATUS.degraded,
      skipped: false,
      error: true,
      reasonCode,
    };
  }
}

export function requestFirebaseSessionRecovery(options = {}) {
  const uid = String(options?.uid || sessionState.uid || '').trim();
  const reason = normalizeReason(options?.reason || 'manual_recovery');
  const immediate = Boolean(options?.immediate);
  const forceRefreshToken = options?.forceRefreshToken !== false;

  if (!uid) {
    return { scheduled: false, reasonCode: 'session_missing_uid' };
  }

  if (immediate || typeof window === 'undefined') {
    return ensureFirebaseSession({
      uid,
      reason,
      force: true,
      forceRefreshToken,
    });
  }

  if (recoveryTimer) {
    return { scheduled: true, reasonCode: 'session_recovery_already_scheduled' };
  }

  const delayMs = getNextRetryDelayMs(uid);
  updateSessionState({
    status: FIREBASE_SESSION_STATUS.recovering,
    uid,
    reasonCode: buildReasonCode('session_recovery_scheduled', reason),
    retryAttempt: getRetryAttempt(uid),
    nextRetryDelayMs: delayMs,
  }, 'session_recovery_scheduled', { uid, reason, delayMs });

  recoveryTimer = window.setTimeout(() => {
    recoveryTimer = null;
    void ensureFirebaseSession({
      uid,
      reason,
      force: true,
      forceRefreshToken,
    });
  }, delayMs);

  return { scheduled: true, reasonCode: 'session_recovery_scheduled', delayMs };
}

function handleOnline() {
  if (!sessionState.uid) {
    updateSessionState({
      status: FIREBASE_SESSION_STATUS.authReady,
      reasonCode: 'session_online_guest',
      nextRetryDelayMs: 0,
    }, 'session_online_guest');
    return;
  }

  void requestFirebaseSessionRecovery({
    uid: sessionState.uid,
    reason: 'browser_online',
    immediate: true,
    forceRefreshToken: true,
  });
}

function handleOffline() {
  updateSessionState({
    status: FIREBASE_SESSION_STATUS.offline,
    reasonCode: 'session_browser_offline',
    nextRetryDelayMs: sessionState.uid ? getNextRetryDelayMs(sessionState.uid) : 0,
  }, 'session_browser_offline', { uid: sessionState.uid });
}

function handleVisibilityChange() {
  if (typeof document === 'undefined' || document.visibilityState !== 'visible' || !sessionState.uid) {
    return;
  }

  if (
    sessionState.status === FIREBASE_SESSION_STATUS.degraded ||
    sessionState.status === FIREBASE_SESSION_STATUS.offline ||
    sessionState.status === FIREBASE_SESSION_STATUS.recovering
  ) {
    void requestFirebaseSessionRecovery({
      uid: sessionState.uid,
      reason: 'visibility_visible',
      immediate: true,
      forceRefreshToken: true,
    });
  }
}

export function startFirebaseSessionController() {
  if (lifecycleStarted || typeof window === 'undefined') {
    return () => {};
  }

  lifecycleStarted = true;

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  onlineUnsubscribe = () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    visibilityUnsubscribe = () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }

  return () => {
    stopFirebaseSessionController();
  };
}

export function stopFirebaseSessionController() {
  clearScheduledRecoveryTimer();

  if (onlineUnsubscribe) {
    onlineUnsubscribe();
    onlineUnsubscribe = null;
  }

  if (visibilityUnsubscribe) {
    visibilityUnsubscribe();
    visibilityUnsubscribe = null;
  }

  lifecycleStarted = false;
}

export function resetFirebaseSessionControllerForTests() {
  stopFirebaseSessionController();
  lastSuccessfulWarmupByUid = new Map();
  lastFailedWarmupByUid = new Map();
  retryAttemptByUid = new Map();
  listeners = new Set();
  sessionState = buildInitialState();
}

export const firebaseSessionControllerConfig = Object.freeze({
  authWarmupTtlMs: AUTH_WARMUP_TTL_MS,
  authWarmupFailureRetryMs: AUTH_WARMUP_FAILURE_RETRY_MS,
  recoveryDelaysMs: SESSION_RECOVERY_DELAYS_MS,
});
