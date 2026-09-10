import { describe, expect, it } from 'vitest';

import { BILLING_PROVIDERS, getBillingRuntimePolicy } from './billingRuntime';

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
});
