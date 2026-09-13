import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
} from '@react-native-firebase/firestore';

function normalizeEntitlementSnapshot(snapshot: { exists(): boolean; data(): Record<string, unknown> | undefined }) {
  if (!snapshot.exists()) return null;
  const data = snapshot.data() || {};
  const normalized: Record<string, unknown> = {
    active: Boolean(data.active),
    plan: data.plan || null,
    status: data.status || null,
    entitlements: data.entitlements && typeof data.entitlements === 'object' ? data.entitlements : {},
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
    if (Object.prototype.hasOwnProperty.call(data, key)) normalized[key] = data[key] ?? null;
  });
  return normalized;
}

export async function getPremiumEntitlement(uid: string) {
  if (!uid) return null;
  return normalizeEntitlementSnapshot(await getDoc(doc(getFirestore(), 'users', uid, 'entitlements', 'premium')));
}

export function observePremiumEntitlement(
  uid: string,
  onValue: (value: unknown) => void,
  onError?: (error: unknown) => void,
) {
  if (!uid) return () => {};
  return onSnapshot(
    doc(getFirestore(), 'users', uid, 'entitlements', 'premium'),
    (snapshot) => onValue(normalizeEntitlementSnapshot(snapshot)),
    (error) => onError?.(error),
  );
}
