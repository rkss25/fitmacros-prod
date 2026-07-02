import { describe, expect, it } from 'vitest';

import { getBillingRuntimePolicy, getNativeBillingUnavailableFeedback } from './billingRuntime';
import { getRevenueCatConfigStatus, readRevenueCatPublicConfig, REVENUECAT_PUBLIC_ENV_KEYS } from './revenueCatConfig';

function createCapacitorEnvironment(isNative) {
  return {
    window: {
      Capacitor: {
        isNativePlatform: () => isNative,
      },
    },
  };
}

describe('billing runtime policy', () => {
  it('keeps Paddle available for browser and PWA billing', () => {
    const policy = getBillingRuntimePolicy(createCapacitorEnvironment(false));

    expect(policy.isNativeBillingRuntime).toBe(false);
    expect(policy.canUsePaddleCheckout).toBe(true);
    expect(policy.canUsePaddlePortal).toBe(true);
    expect(policy.webBillingProvider).toBe('paddle');
    expect(policy.entitlementProvider).toBe('firebase_firestore');
  });

  it('blocks Paddle checkout and portal actions inside Capacitor native runtime', () => {
    const policy = getBillingRuntimePolicy(createCapacitorEnvironment(true));

    expect(policy.isNativeBillingRuntime).toBe(true);
    expect(policy.canUsePaddleCheckout).toBe(false);
    expect(policy.canUsePaddlePortal).toBe(false);
    expect(policy.nativeBillingProvider).toBe('revenuecat');
    expect(policy.canStartNativePurchase).toBe(false);
  });

  it('returns a neutral native billing feedback message without claiming purchases work', () => {
    expect(getNativeBillingUnavailableFeedback()).toEqual({
      variant: 'info',
      message: 'Use the web app to start or manage Premium while native billing is being prepared.',
    });
  });
});

describe('RevenueCat public config scaffold', () => {
  it('uses explicit public environment keys for the future native purchase phase', () => {
    expect(Object.values(REVENUECAT_PUBLIC_ENV_KEYS)).toEqual([
      'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
      'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
      'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
      'VITE_REVENUECAT_IOS_PREMIUM_MONTHLY_PRODUCT_ID',
      'VITE_REVENUECAT_IOS_PREMIUM_ANNUAL_PRODUCT_ID',
      'VITE_REVENUECAT_ANDROID_PREMIUM_MONTHLY_PRODUCT_ID',
      'VITE_REVENUECAT_ANDROID_PREMIUM_ANNUAL_PRODUCT_ID',
    ]);
  });

  it('reports missing RevenueCat values instead of activating untested purchases', () => {
    const config = readRevenueCatPublicConfig({});
    const status = getRevenueCatConfigStatus(config);

    expect(status.configured).toBe(false);
    expect(status.missingKeys).toEqual([
      'iosApiKey',
      'androidApiKey',
      'entitlementId',
      'iosMonthlyProductId',
      'iosAnnualProductId',
      'androidMonthlyProductId',
      'androidAnnualProductId',
    ]);
  });
});
