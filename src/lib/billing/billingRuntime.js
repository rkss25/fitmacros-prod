export const BILLING_PROVIDERS = Object.freeze({
  web: 'paddle',
  native: 'revenuecat',
  entitlement: 'firebase_firestore',
});

export const NATIVE_BILLING_COPY = Object.freeze({
  title: 'Premium for iOS and Android',
  description: 'Premium purchases in the iOS and Android apps use the device app store. Web and PWA checkout stays on Paddle.',
  unavailableTitle: 'Store billing is unavailable',
  unavailableDescription: 'This build is not configured for native store purchases yet.',
  activeDescription: 'Your Premium access is synced to this fitmacros account.',
  actionLabel: 'Subscribe',
  restoreLabel: 'Restore purchases',
  manageLabel: 'Restore purchases',
  feedbackMessage: 'Store billing is unavailable in this build.',
  syncNotice: 'After purchase or restore, fitmacros refreshes Premium access through the shared Firebase entitlement contract.',
});

export function getBillingRuntimePolicy() {
  return Object.freeze({
    isNativeBillingRuntime: false,
    nativePlatform: '',
    webBillingProvider: BILLING_PROVIDERS.web,
    nativeBillingProvider: BILLING_PROVIDERS.native,
    entitlementProvider: BILLING_PROVIDERS.entitlement,
    canUsePaddleCheckout: true,
    canUsePaddlePortal: true,
    canStartNativePurchase: false,
    nativeBillingConfigured: false,
    nativeBillingMissingKeys: Object.freeze([]),
    nativeBillingUsesTestStore: false,
  });
}

/**
 * @param {{
 *   platform?: string,
 *   configured?: boolean,
 *   missingKeys?: readonly string[],
 *   usesTestStore?: boolean,
 * }} options
 */
export function buildNativeBillingRuntimePolicy({
  platform = '',
  configured = false,
  missingKeys = [],
  usesTestStore = false,
} = {}) {
  return Object.freeze({
    isNativeBillingRuntime: true,
    nativePlatform: String(platform || '').trim().toLowerCase(),
    webBillingProvider: BILLING_PROVIDERS.web,
    nativeBillingProvider: BILLING_PROVIDERS.native,
    entitlementProvider: BILLING_PROVIDERS.entitlement,
    canUsePaddleCheckout: false,
    canUsePaddlePortal: false,
    canStartNativePurchase: Boolean(configured),
    nativeBillingConfigured: Boolean(configured),
    nativeBillingMissingKeys: Object.freeze([...(missingKeys || [])]),
    nativeBillingUsesTestStore: Boolean(usesTestStore),
  });
}

export function getNativeBillingUnavailableFeedback() {
  return Object.freeze({
    variant: 'info',
    message: NATIVE_BILLING_COPY.feedbackMessage,
  });
}
