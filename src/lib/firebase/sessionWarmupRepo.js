import { enableNetwork } from 'firebase/firestore';

import { auth, db } from './client';
import { reportError } from '../observability/errorReporter';

let lastAuthWarmupByUid = new Map();
const AUTH_WARMUP_TTL_MS = 10 * 60 * 1000;

function now() {
  return Date.now();
}

function shouldSkipRecentWarmup(uid) {
  const lastRunAt = Number(lastAuthWarmupByUid.get(uid) || 0);
  return lastRunAt > 0 && now() - lastRunAt < AUTH_WARMUP_TTL_MS;
}

export async function warmAuthenticatedFirebaseSession(uid) {
  const safeUid = String(uid || '').trim();

  if (!safeUid || shouldSkipRecentWarmup(safeUid)) {
    return { skipped: true };
  }

  lastAuthWarmupByUid.set(safeUid, now());

  try {
    const currentUser = auth.currentUser;

    if (currentUser?.uid === safeUid && typeof currentUser.getIdToken === 'function') {
      await currentUser.getIdToken(false);
    }

    await enableNetwork(db);

    return { skipped: false };
  } catch (error) {
    reportError(error, {
      area: 'firebase',
      action: 'warm_authenticated_session',
    });

    return { skipped: false, error: true };
  }
}

export function clearFirebaseSessionWarmupForTests() {
  lastAuthWarmupByUid = new Map();
}
