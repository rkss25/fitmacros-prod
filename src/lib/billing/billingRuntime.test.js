import { describe, expect, it } from 'vitest';

import { getBillingRuntimePolicy, getNativeBillingUnavailableFeedback } from './billingRuntime';
import {
  getRevenueCatApiKeyForPlatform,
  getRevenueCatConfigStatus,
  readRevenueCatPublicConfig,
  REVENUECAT_DEFAULTS,
  REVENUECAT_PUBLIC_ENV_KEYS,
} from './revenueCatConfig';

function createCapacitorEnvironment(isNative, platform = 'ios') {
  return {
    window: {
      Capacitor: {
        isNativePlatform: () => isNative,
        getPlatform: () => platform,
      },
    },
  };
}

function createRevenueCatEnv(overrides = {}) {
  return {
    VITE_REVENUECAT_TEST_STORE_API_KEY: 'test_public_key',
    VITE_REVENUECAT_OFFERING_ID: 'default',
    VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID: 'premium',
    VITE_REVENUECAT_MONTHLY_PACKAGE_ID: '$rc_monthly',
    VITE_REVENUECAT_ANNUAL_PACKAGE_ID: '$rc_annual',
    ...overrides,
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
    expect(policy.nativePlatform).toBe('ios');
  });

  it('returns neutral native billing feedback without granting entitlement from UI', () => {
    expect(getNativeBillingUnavailableFeedback()).toEqual({
      variant: 'info',
      message: 'Native checkout is not ready yet. Use web checkout while native billing is being configured.',
    });
  });
});

describe('RevenueCat public config', () => {
  it('uses explicit public environment keys for native Test Store and future platform keys', () => {
    expect(Object.values(REVENUECAT_PUBLIC_ENV_KEYS)).toEqual([
      'VITE_REVENUECAT_TEST_STORE_API_KEY',
      'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
      'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
      'VITE_REVENUECAT_OFFERING_ID',
      'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
      'VITE_REVENUECAT_MONTHLY_PACKAGE_ID',
      'VITE_REVENUECAT_ANNUAL_PACKAGE_ID',
    ]);
  });

  it('keeps dashboard identifiers aligned to the approved RevenueCat setup', () => {
    expect(REVENUECAT_DEFAULTS).toEqual({
      offeringId: 'default',
      entitlementId: 'premium',
      monthlyPackageId: '$rc_monthly',
      annualPackageId: '$rc_annual',
    });
  });

  it('reports missing RevenueCat key values instead of activating incomplete purchases', () => {
    const config = readRevenueCatPublicConfig({});
    const status = getRevenueCatConfigStatus(config, 'ios');

    expect(status.configured).toBe(false);
    expect(status.missingKeys).toEqual(['iosApiKey']);
  });

  it('uses the Test Store public SDK key when configured for native testing', () => {
    const config = readRevenueCatPublicConfig(createRevenueCatEnv());
    const status = getRevenueCatConfigStatus(config, 'android');
    const apiKey = getRevenueCatApiKeyForPlatform(config, 'android');

    expect(status.configured).toBe(true);
    expect(status.usesTestStore).toBe(true);
    expect(apiKey).toEqual({
      apiKey: 'test_public_key',
      source: 'test_store',
    });
  });

  it('falls back to platform public SDK keys when no Test Store key is present', () => {
    const config = readRevenueCatPublicConfig(createRevenueCatEnv({
      VITE_REVENUECAT_TEST_STORE_API_KEY: '',
      VITE_REVENUECAT_IOS_PUBLIC_API_KEY: 'appl_public_key',
      VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY: 'goog_public_key',
    }));

    expect(getRevenueCatApiKeyForPlatform(config, 'ios')).toEqual({
      apiKey: 'appl_public_key',
      source: 'ios',
    });
    expect(getRevenueCatApiKeyForPlatform(config, 'android')).toEqual({
      apiKey: 'goog_public_key',
      source: 'android',
    });
  });
});
