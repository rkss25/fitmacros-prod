import { describe, expect, it } from 'vitest';

import {
  getRevenueCatApiKeyForPlatform,
  getRevenueCatConfigStatus,
  readRevenueCatPublicConfig,
} from './revenueCatConfig';

function buildEnv(overrides = {}) {
  return {
    VITE_REVENUECAT_TEST_STORE_API_KEY: 'test_public_key',
    VITE_REVENUECAT_IOS_PUBLIC_API_KEY: 'appl_ios_key',
    VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY: 'goog_android_key',
    VITE_REVENUECAT_OFFERING_ID: 'default',
    VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID: 'premium',
    VITE_REVENUECAT_MONTHLY_PACKAGE_ID: '$rc_monthly',
    VITE_REVENUECAT_ANNUAL_PACKAGE_ID: '$rc_annual',
    VITE_REVENUECAT_MONTHLY_PRODUCT_ID: 'fitmacros_premium_monthly',
    VITE_REVENUECAT_ANNUAL_PRODUCT_ID: 'fitmacros_premium_annual',
    ...overrides,
  };
}

describe('revenueCatConfig', () => {
  it('keeps the approved offering, entitlement, package, and product ids', () => {
    const config = readRevenueCatPublicConfig(buildEnv());

    expect(config.offeringId).toBe('default');
    expect(config.entitlementId).toBe('premium');
    expect(config.packageIds).toEqual({ monthly: '$rc_monthly', annual: '$rc_annual' });
    expect(config.productIds).toEqual({
      monthly: 'fitmacros_premium_monthly',
      annual: 'fitmacros_premium_annual',
    });
  });

  it('uses Test Store only when the native build allows it', () => {
    const config = readRevenueCatPublicConfig(buildEnv());
    expect(getRevenueCatApiKeyForPlatform(config, 'ios', { allowTestStore: true })).toEqual({
      apiKey: 'test_public_key',
      source: 'test_store',
    });
    expect(getRevenueCatApiKeyForPlatform(config, 'ios', { allowTestStore: false })).toEqual({
      apiKey: 'appl_ios_key',
      source: 'ios',
    });
  });

  it('fails production-style configuration when only a Test Store key is present', () => {
    const config = readRevenueCatPublicConfig(buildEnv({
      VITE_REVENUECAT_IOS_PUBLIC_API_KEY: '',
      VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY: '',
    }));
    const status = getRevenueCatConfigStatus(config, 'ios', { allowTestStore: false });

    expect(status.configured).toBe(false);
    expect(status.testStoreBlocked).toBe(true);
    expect(status.missingKeys).toContain('iosApiKey');
  });
});
