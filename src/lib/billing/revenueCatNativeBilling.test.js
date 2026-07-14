import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  __resetRevenueCatNativeBillingForTests,
  __setRevenueCatSdkLoaderForTests,
  fetchRevenueCatNativeOfferings,
  getRevenueCatNativeSupport,
  purchaseRevenueCatNativePackage,
  restoreRevenueCatNativePurchases,
} from './revenueCatNativeBilling';

function createNativeEnvironment(platform = 'ios') {
  return {
    window: {
      Capacitor: {
        isNativePlatform: () => true,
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

function createCustomerInfo(active = true) {
  return {
    entitlements: {
      active: active ? {
        premium: {
          identifier: 'premium',
          isActive: true,
          store: 'TEST_STORE',
          periodType: 'TRIAL',
          expirationDate: '2026-07-16T00:00:00Z',
        },
      } : {},
      all: {},
    },
    activeSubscriptions: active ? ['fitmacros_premium_monthly'] : [],
    managementURL: '',
    latestExpirationDate: active ? '2026-07-16T00:00:00Z' : null,
  };
}

function createPackage(identifier, productIdentifier, priceString) {
  return {
    identifier,
    packageType: identifier === '$rc_annual' ? 'ANNUAL' : 'MONTHLY',
    product: {
      identifier: productIdentifier,
      priceString,
    },
    offeringIdentifier: 'default',
  };
}

function createSdkMock() {
  const monthlyPackage = createPackage('$rc_monthly', 'fitmacros_premium_monthly', '$4.99');
  const annualPackage = createPackage('$rc_annual', 'fitmacros_premium_annual', '$39.99');
  const customerInfo = createCustomerInfo(true);
  const Purchases = {
    configure: vi.fn().mockResolvedValue(undefined),
    logIn: vi.fn().mockResolvedValue({ customerInfo }),
    getOfferings: vi.fn().mockResolvedValue({
      all: {
        default: {
          identifier: 'default',
          availablePackages: [monthlyPackage, annualPackage],
          monthly: monthlyPackage,
          annual: annualPackage,
        },
      },
      current: null,
    }),
    getCustomerInfo: vi.fn().mockResolvedValue({ customerInfo }),
    purchasePackage: vi.fn().mockResolvedValue({
      customerInfo,
      productIdentifier: 'fitmacros_premium_monthly',
    }),
    restorePurchases: vi.fn().mockResolvedValue({ customerInfo }),
  };

  return { Purchases, monthlyPackage, annualPackage };
}

describe('RevenueCat native billing service', () => {
  let sdk;

  beforeEach(() => {
    sdk = createSdkMock();
    __setRevenueCatSdkLoaderForTests(() => Promise.resolve({ Purchases: sdk.Purchases }));
  });

  afterEach(() => {
    __resetRevenueCatNativeBillingForTests();
  });

  it('reports native support only when running in Capacitor native runtime with config', () => {
    const support = getRevenueCatNativeSupport({
      environment: createNativeEnvironment('ios'),
      env: createRevenueCatEnv(),
    });

    expect(support.canUseNativeBilling).toBe(true);
    expect(support.offeringId).toBe('default');
    expect(support.entitlementId).toBe('premium');
    expect(support.packageIds).toEqual({
      monthly: '$rc_monthly',
      annual: '$rc_annual',
    });
  });

  it('does not initialize RevenueCat outside native runtime', async () => {
    const result = await fetchRevenueCatNativeOfferings({
      appUserId: 'user-1',
      environment: { window: { Capacitor: { isNativePlatform: () => false } } },
      env: createRevenueCatEnv(),
    });

    expect(result.ok).toBe(false);
    expect(result.code).toBe('not_native_runtime');
    expect(sdk.Purchases.configure).not.toHaveBeenCalled();
  });

  it('configures RevenueCat and maps default monthly and annual packages', async () => {
    const result = await fetchRevenueCatNativeOfferings({
      appUserId: 'user-1',
      environment: createNativeEnvironment('ios'),
      env: createRevenueCatEnv(),
    });

    expect(result.ok).toBe(true);
    expect(sdk.Purchases.configure).toHaveBeenCalledWith({
      apiKey: 'test_public_key',
      appUserID: 'user-1',
    });
    expect(result.plans.map((plan) => [plan.key, plan.price, plan.packageIdentifier, plan.productIdentifier])).toEqual([
      ['monthly', '$4.99', '$rc_monthly', 'fitmacros_premium_monthly'],
      ['annual', '$39.99', '$rc_annual', 'fitmacros_premium_annual'],
    ]);
  });

  it('purchases the selected package without writing Firebase entitlement directly', async () => {
    await fetchRevenueCatNativeOfferings({
      appUserId: 'user-1',
      environment: createNativeEnvironment('ios'),
      env: createRevenueCatEnv(),
    });

    const result = await purchaseRevenueCatNativePackage({
      interval: 'annual',
      appUserId: 'user-1',
      environment: createNativeEnvironment('ios'),
      env: createRevenueCatEnv(),
    });

    expect(result.ok).toBe(true);
    expect(sdk.Purchases.purchasePackage).toHaveBeenCalledWith({
      aPackage: sdk.annualPackage,
    });
    expect(result.entitlementSummary.entitlementActive).toBe(true);
  });

  it('restores purchases from a user-triggered service call', async () => {
    const result = await restoreRevenueCatNativePurchases({
      appUserId: 'user-1',
      environment: createNativeEnvironment('android'),
      env: createRevenueCatEnv(),
    });

    expect(result.ok).toBe(true);
    expect(sdk.Purchases.restorePurchases).toHaveBeenCalledTimes(1);
    expect(result.entitlementSummary.store).toBe('TEST_STORE');
  });
});
