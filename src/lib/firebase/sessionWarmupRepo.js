import { enableNetwork } from 'firebase/firestore';

import { auth, db } from './client';
import { reportError } from '../observability/errorReporter';

let lastSuccessfulAuthWarmupByUid = new Map();
let lastFailedAuthWarmupByUid = new Map();
const AUTH_WARMUP_TTL_MS = 10 * 60 * 1000;
const AUTH_WARMUP_FAILURE_RETRY_MS = 15 * 1000;

function now() {
  return Date.now();
}

function shouldSkipRecentWarmup(uid, { force = false } = {}) {
  if (force) {
    return false;
  }

  const lastSuccessAt = Number(lastSuccessfulAuthWarmupByUid.get(uid) || 0);
  if (lastSuccessAt > 0 && now() - lastSuccessAt < AUTH_WARMUP_TTL_MS) {
    return true;
  }

  const lastFailureAt = Number(lastFailedAuthWarmupByUid.get(uid) || 0);
  return lastFailureAt > 0 && now() - lastFailureAt < AUTH_WARMUP_FAILURE_RETRY_MS;
}

export async function warmAuthenticatedFirebaseSession(uid, options = {}) {
  const safeUid = String(uid || '').trim();
  const force = Boolean(options?.force);

  if (!safeUid || shouldSkipRecentWarmup(safeUid, { force })) {
    return { skipped: true };
  }

  try {
    const currentUser = auth.currentUser;

    if (currentUser?.uid === safeUid && typeof currentUser.getIdToken === 'function') {
      await currentUser.getIdToken(Boolean(options?.forceRefreshToken));
    }

    await enableNetwork(db);

    lastSuccessfulAuthWarmupByUid.set(safeUid, now());
    lastFailedAuthWarmupByUid.delete(safeUid);

    return { skipped: false, recovered: true };
  } catch (error) {
    lastFailedAuthWarmupByUid.set(safeUid, now());

    reportError(error, {
      area: 'firebase',
      action: 'warm_authenticated_session',
    });

    return { skipped: false, error: true };
  }
}

export async function recoverAuthenticatedFirebaseSession(uid) {
  return warmAuthenticatedFirebaseSession(uid, {
    force: true,
    forceRefreshToken: true,
  });
}

export function clearFirebaseSessionWarmupForTests() {
  lastSuccessfulAuthWarmupByUid = new Map();
  lastFailedAuthWarmupByUid = new Map();
}

export const firebaseSessionWarmupConfig = Object.freeze({
  authWarmupTtlMs: AUTH_WARMUP_TTL_MS,
  authWarmupFailureRetryMs: AUTH_WARMUP_FAILURE_RETRY_MS,
});
