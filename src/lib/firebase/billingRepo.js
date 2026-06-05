import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from './client';
import { readWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { unwrapFirebaseReadResult } from './operationResultHelpers';

const DEFAULT_ENTITLEMENT_POLL_INTERVAL_MS = 5 * 60 * 1000;
const RECOVERY_ENTITLEMENT_POLL_DELAY_MS = 30 * 1000;

function normalizeEntitlementSnapshot(snapshot) {
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() || {};

  return {
    active: Boolean(data.active),
    plan: data.plan || null,
    status: data.status || null,
    entitlements:
      data.entitlements && typeof data.entitlements === 'object'
        ? data.entitlements
        : {},
    source: data.source || 'backend',
    updatedAt: data.updatedAt || null,
    lastSyncedAt: data.lastSyncedAt || data.updatedAt || null,
  };
}

export async function getPremiumEntitlement(uid) {
  if (!uid) {
    return null;
  }

  const entitlementRef = doc(db, 'users', uid, 'entitlements', 'premium');
  const result = await readWithFirebaseSession({
    operationName: 'get_premium_entitlement',
    uid,
    dedupeKeyParts: [uid, 'premium'],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: null,
    maxRetries: 1,
    run: async () => normalizeEntitlementSnapshot(await getDoc(entitlementRef)),
  });

  return unwrapFirebaseReadResult(result, null);
}

export function observePremiumEntitlement(uid, onValue, onError, options = {}) {
  if (!uid) {
    return () => {};
  }

  let stopped = false;
  let timeoutId = null;
  let activeRequestId = 0;
  const pollIntervalMs = Math.max(
    Number(options.pollIntervalMs) || DEFAULT_ENTITLEMENT_POLL_INTERVAL_MS,
    10_000
  );
  const recoveryDelayMs = Math.max(
    Number(options.recoveryDelayMs) || RECOVERY_ENTITLEMENT_POLL_DELAY_MS,
    5_000
  );

  const clearPendingPoll = () => {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const schedulePoll = (delayMs) => {
    if (stopped || typeof window === 'undefined') {
      return;
    }

    clearPendingPoll();
    timeoutId = window.setTimeout(() => {
      timeoutId = null;
      void pollEntitlement();
    }, delayMs);
  };

  const pollEntitlement = async () => {
    if (stopped) {
      return;
    }

    const requestId = activeRequestId + 1;
    activeRequestId = requestId;

    try {
      const entitlement = await getPremiumEntitlement(uid);

      if (stopped || requestId !== activeRequestId) {
        return;
      }

      if (typeof onValue === 'function') {
        onValue(entitlement);
      }

      schedulePoll(pollIntervalMs);
    } catch (error) {
      if (stopped || requestId !== activeRequestId) {
        return;
      }

      if (typeof onError === 'function') {
        onError(error);
      }

      schedulePoll(recoveryDelayMs);
    }
  };

  const handleRecoverySignal = () => {
    if (stopped) {
      return;
    }

    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return;
    }

    schedulePoll(0);
  };

  const handleVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      handleRecoverySignal();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleRecoverySignal);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  schedulePoll(0);

  return () => {
    stopped = true;
    activeRequestId += 1;
    clearPendingPoll();

    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleRecoverySignal);
    }

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
  };
}
