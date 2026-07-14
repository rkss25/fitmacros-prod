import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
import { getRevenueCatConfigStatus, readRevenueCatPublicConfig } from './revenueCatConfig';

function getRuntimeWindow(environment = globalThis) {
  if (environment?.window) return environment.window;
  if (typeof window !== 'undefined') return window;
  return null;
}

export const BILLING_PROVIDERS = Object.freeze({
  web: 'paddle',
  native: 'revenuecat',
  entitlement: 'firebase_firestore',
});

export const NATIVE_BILLING_COPY = Object.freeze({
  title: 'Native Premium checkout',
  description: 'Premium purchases in the iOS and Android apps use native app-store billing. Web and PWA checkout stays on Paddle.',
  unavailableTitle: 'Native billing is not configured yet',
  unavailableDescription: 'Native checkout needs the RevenueCat public SDK key and package configuration before purchases can start in the app.',
  activeDescription: 'Your Premium access is synced to this account. Restore purchases from the app if you bought Premium natively.',
  actionLabel: 'Continue',
  restoreLabel: 'Restore purchases',
  manageLabel: 'Restore purchases',
  feedbackMessage: 'Native checkout is not ready yet. Use web checkout while native billing is being configured.',
  syncNotice: 'After native purchase or restore, fitmacros refreshes account access. Final account-wide entitlement sync remains a separate backend phase.',
});

export function getNativeBillingPlatform(environment = globalThis) {
  const runtimeWindow = getRuntimeWindow(environment);
  const capacitor = runtimeWindow?.Capacitor || environment?.Capacitor || null;

  try {
    const platform = String(capacitor?.getPlatform?.() || '').trim().toLowerCase();

    if (platform === 'ios' || platform === 'android') {
      return platform;
    }
  } catch {
    return '';
  }

  return '';
}

export function getBillingRuntimePolicy(environment = globalThis) {
  const isNative = getIsCapacitorNativeContext(environment);
  const nativePlatform = isNative ? getNativeBillingPlatform(environment) : '';
  const revenueCatConfig = readRevenueCatPublicConfig();
  const revenueCatStatus = getRevenueCatConfigStatus(revenueCatConfig, nativePlatform);

  return Object.freeze({
    isNativeBillingRuntime: isNative,
    nativePlatform,
    webBillingProvider: BILLING_PROVIDERS.web,
    nativeBillingProvider: BILLING_PROVIDERS.native,
    entitlementProvider: BILLING_PROVIDERS.entitlement,
    canUsePaddleCheckout: !isNative,
    canUsePaddlePortal: !isNative,
    canStartNativePurchase: isNative && revenueCatStatus.configured,
    nativeBillingConfigured: revenueCatStatus.configured,
    nativeBillingMissingKeys: revenueCatStatus.missingKeys,
    nativeBillingUsesTestStore: revenueCatStatus.usesTestStore,
  });
}

export function getNativeBillingUnavailableFeedback() {
  return Object.freeze({
    variant: 'info',
    message: NATIVE_BILLING_COPY.feedbackMessage,
  });
}
