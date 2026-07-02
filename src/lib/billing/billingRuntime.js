import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
import { getRevenueCatConfigStatus, readRevenueCatPublicConfig } from './revenueCatConfig';

export const BILLING_PROVIDERS = Object.freeze({
  web: 'paddle',
  native: 'revenuecat',
  entitlement: 'firebase_firestore',
});

export const NATIVE_BILLING_COPY = Object.freeze({
  title: 'Native billing is being prepared',
  description: 'Premium purchases inside the iOS and Android apps will use App Store and Google Play billing. For now, use the web app to start or manage Premium.',
  activeDescription: 'Your Premium access is synced to this account. Subscription changes are managed from the web app until native billing is active.',
  actionLabel: 'Use web app',
  manageLabel: 'Manage on web',
  feedbackMessage: 'Use the web app to start or manage Premium while native billing is being prepared.',
});

export function getBillingRuntimePolicy(environment = globalThis) {
  const isNative = getIsCapacitorNativeContext(environment);
  const revenueCatConfig = readRevenueCatPublicConfig();
  const revenueCatStatus = getRevenueCatConfigStatus(revenueCatConfig);

  return Object.freeze({
    isNativeBillingRuntime: isNative,
    webBillingProvider: BILLING_PROVIDERS.web,
    nativeBillingProvider: BILLING_PROVIDERS.native,
    entitlementProvider: BILLING_PROVIDERS.entitlement,
    canUsePaddleCheckout: !isNative,
    canUsePaddlePortal: !isNative,
    canStartNativePurchase: false,
    nativeBillingConfigured: revenueCatStatus.configured,
    nativeBillingMissingKeys: revenueCatStatus.missingKeys,
  });
}

export function getNativeBillingUnavailableFeedback() {
  return Object.freeze({
    variant: 'info',
    message: NATIVE_BILLING_COPY.feedbackMessage,
  });
}
