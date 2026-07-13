import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from './client';
import { FIREBASE_READ_RESULT_STATUS } from './operationResult';
import { readWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { unwrapFirebaseReadResult } from './operationResultHelpers';

const RECOVERY_ENTITLEMENT_POLL_DELAY_MS = 30 * 1000;

function resolveContinuousPollIntervalMs(options = {}) {
  if (options.pollIntervalMs === false || options.pollIntervalMs === null) {
    return 0;
  }

  const pollIntervalMs = Number(options.pollIntervalMs);

  return Number.isFinite(pollIntervalMs) && pollIntervalMs > 0
    ? Math.max(pollIntervalMs, 10_000)
    : 0;
}

function normalizeEntitlementSnapshot(snapshot) {
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() || {};

  const normalized = {
    active: Boolean(data.active),
    plan: data.plan || null,
    status: data.status || null,
    entitlements:
      data.entitlements && typeof data.entitlements === 'object'
        ? data.entitlements
        : {},
    source: data.source || 'backend',
    provider: data.provider || data.billingProvider || null,
    billingProvider: data.billingProvider || data.provider || null,
    paddleCustomerId: data.paddleCustomerId || null,
    paddleSubscriptionId: data.paddleSubscriptionId || null,
    paddlePriceId: data.paddlePriceId || null,
    revenueCatAppUserId: data.revenueCatAppUserId || null,
    revenueCatOriginalAppUserId: data.revenueCatOriginalAppUserId || null,
    revenueCatEventId: data.revenueCatEventId || null,
    revenueCatEventType: data.revenueCatEventType || null,
    revenueCatEnvironment: data.revenueCatEnvironment || null,
    revenueCatStore: data.revenueCatStore || null,
    revenueCatProductId: data.revenueCatProductId || null,
    revenueCatTransactionId: data.revenueCatTransactionId || null,
    revenueCatOriginalTransactionId: data.revenueCatOriginalTransactionId || null,
    billingInterval: data.billingInterval || null,
    accessPlan: data.accessPlan || data.plan || null,
    accessStatus: data.accessStatus || data.status || null,
    trialUsed: Boolean(data.trialUsed),
    trialEligible: data.trialEligible === true,
    checkoutMode: data.checkoutMode || data.lastCheckoutMode || null,
    accessDecisionSource: data.accessDecisionSource || null,
    reconcileReason: data.reconcileReason || null,
    lastReconcileStatus: data.lastReconcileStatus || null,
    updatedAt: data.updatedAt || null,
    lastSyncedAt: data.lastSyncedAt || data.lastPaddleSyncAt || data.lastRevenueCatSyncAt || data.updatedAt || null,
    lastPaddleSyncAt: data.lastPaddleSyncAt || null,
    lastRevenueCatSyncAt: data.lastRevenueCatSyncAt || null,
  };

  ['currentPeriodEnd', 'trialEndsAt', 'startedAt', 'cancelAtPeriodEnd', 'pastDueGraceDays', 'accessExpiresAt', 'nextReconcileAt', 'lastReconciledAt'].forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      normalized[key] = data[key] ?? null;
    }
  });

  return normalized;
}

async function readPremiumEntitlement(uid) {
  if (!uid) {
    return { status: FIREBASE_READ_RESULT_STATUS.missing, data: null, reasonCode: '' };
  }

  const entitlementRef = doc(db, 'users', uid, 'entitlements', 'premium');
  return readWithFirebaseSession({
    operationName: 'get_premium_entitlement',
    uid,
    dedupeKeyParts: [uid, 'premium'],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: null,
    maxRetries: 1,
    run: async () => normalizeEntitlementSnapshot(await getDoc(entitlementRef)),
  });
}

export async function getPremiumEntitlement(uid) {
  const result = await readPremiumEntitlement(uid);
  return unwrapFirebaseReadResult(result, null);
}

export function observePremiumEntitlement(uid, onValue, onError, options = {}) {
  if (!uid) {
    return () => {};
  }

  let stopped = false;
  let timeoutId = null;
  let activeRequestId = 0;
  const pollIntervalMs = resolveContinuousPollIntervalMs(options);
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
      const entitlementResult = await readPremiumEntitlement(uid);

      if (
        entitlementResult.status === FIREBASE_READ_RESULT_STATUS.unavailable ||
        entitlementResult.status === FIREBASE_READ_RESULT_STATUS.rejected
      ) {
        const error = new Error(entitlementResult.reasonCode || 'premium_entitlement_unavailable');
        error.reasonCode = entitlementResult.reasonCode || 'premium_entitlement_unavailable';
        throw error;
      }

      const entitlement = unwrapFirebaseReadResult(entitlementResult, null);

      if (stopped || requestId !== activeRequestId) {
        return;
      }

      if (typeof onValue === 'function') {
        onValue(entitlement);
      }

      if (pollIntervalMs > 0) {
        schedulePoll(pollIntervalMs);
      }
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
