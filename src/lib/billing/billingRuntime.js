export const BILLING_PROVIDERS = Object.freeze({
  web: 'paddle',
  native: 'revenuecat',
  entitlement: 'firebase_firestore',
});

export const NATIVE_BILLING_COPY = Object.freeze({
  title: 'Native Premium checkout',
  description: 'Premium purchases in the iOS and Android apps use native app-store billing. Web and PWA checkout stays on Paddle.',
  unavailableTitle: 'Native billing is not configured yet',
  unavailableDescription: 'Native checkout is completed through the Expo native billing adapter in Phase 2.',
  activeDescription: 'Your Premium access is synced to this account.',
  actionLabel: 'Continue',
  restoreLabel: 'Restore purchases',
  manageLabel: 'Restore purchases',
  feedbackMessage: 'Native checkout is handled by the Expo native billing adapter.',
  syncNotice: 'After native purchase or restore, fitmacros refreshes account access through the shared entitlement contract.',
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

export function getNativeBillingUnavailableFeedback() {
  return Object.freeze({
    variant: 'info',
    message: NATIVE_BILLING_COPY.feedbackMessage,
  });
}
