import { describe, expect, it } from 'vitest';

import {
  BILLING_PROVIDERS,
  buildNativeBillingRuntimePolicy,
  getBillingRuntimePolicy,
} from './billingRuntime';

describe('billingRuntime', () => {
  it('keeps the forward web/PWA runtime on Paddle with the shared Firestore entitlement contract', () => {
    expect(getBillingRuntimePolicy()).toMatchObject({
      isNativeBillingRuntime: false,
      webBillingProvider: 'paddle',
      nativeBillingProvider: 'revenuecat',
      entitlementProvider: 'firebase_firestore',
      canUsePaddleCheckout: true,
      canUsePaddlePortal: true,
      canStartNativePurchase: false,
    });
    expect(BILLING_PROVIDERS).toEqual({
      web: 'paddle',
      native: 'revenuecat',
      entitlement: 'firebase_firestore',
    });
  });

  it('builds a native-only RevenueCat policy without enabling Paddle checkout or portal', () => {
    expect(buildNativeBillingRuntimePolicy({
      platform: 'ios',
      configured: true,
      missingKeys: [],
      usesTestStore: true,
    })).toEqual({
      isNativeBillingRuntime: true,
      nativePlatform: 'ios',
      webBillingProvider: 'paddle',
      nativeBillingProvider: 'revenuecat',
      entitlementProvider: 'firebase_firestore',
      canUsePaddleCheckout: false,
      canUsePaddlePortal: false,
      canStartNativePurchase: true,
      nativeBillingConfigured: true,
      nativeBillingMissingKeys: [],
      nativeBillingUsesTestStore: true,
    });
  });
});
