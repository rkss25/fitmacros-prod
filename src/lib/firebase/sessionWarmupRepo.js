import {
  ensureFirebaseSession,
  firebaseSessionControllerConfig,
  resetFirebaseSessionControllerForTests,
} from './sessionController';

export async function warmAuthenticatedFirebaseSession(uid, options = {}) {
  return ensureFirebaseSession({
    uid,
    reason: 'warm_authenticated_session',
    force: Boolean(options?.force),
    forceRefreshToken: Boolean(options?.forceRefreshToken),
  });
}

export async function recoverAuthenticatedFirebaseSession(uid) {
  return ensureFirebaseSession({
    uid,
    reason: 'recover_authenticated_session',
    force: true,
    forceRefreshToken: true,
  });
}

export function clearFirebaseSessionWarmupForTests() {
  resetFirebaseSessionControllerForTests();
}

export const firebaseSessionWarmupConfig = Object.freeze({
  authWarmupTtlMs: firebaseSessionControllerConfig.authWarmupTtlMs,
  authWarmupFailureRetryMs: firebaseSessionControllerConfig.authWarmupFailureRetryMs,
});
