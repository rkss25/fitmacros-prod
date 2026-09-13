import { describe, expect, it } from 'vitest';

import {
  getRevenueCatUserMessage,
  isRevenueCatEntitlementActive,
  selectRevenueCatOffering,
} from './revenueCatNativeModel';

const expected = {
  offeringId: 'default',
  packageIds: {
    monthly: '$rc_monthly',
    annual: '$rc_annual',
  },
  productIds: {
    monthly: 'fitmacros_premium_monthly',
    annual: 'fitmacros_premium_annual',
  },
} as const;

describe('revenueCatNativeModel', () => {
  it('selects the configured monthly and annual packages with expected product ids', () => {
    const selection = selectRevenueCatOffering({
      current: {
        identifier: 'default',
        availablePackages: [
          {
            identifier: '$rc_monthly',
            product: {
              identifier: 'fitmacros_premium_monthly',
              title: 'Monthly',
              priceString: '$4.99',
              price: 4.99,
              currencyCode: 'USD',
            },
          },
          {
            identifier: '$rc_annual',
            product: {
              identifier: 'fitmacros_premium_annual',
              title: 'Annual',
              priceString: '$39.99',
              price: 39.99,
              currencyCode: 'USD',
            },
          },
        ],
      },
      all: {},
    }, expected);

    expect(selection.valid).toBe(true);
    expect(selection.plans.map((plan) => plan.interval)).toEqual(['monthly', 'annual']);
    expect(selection.missingPackageIds).toEqual([]);
    expect(selection.mismatchedProductIds).toEqual([]);
  });

  it('rejects an offering whose configured package points at an unexpected product', () => {
    const selection = selectRevenueCatOffering({
      current: {
        identifier: 'default',
        availablePackages: [
          {
            identifier: '$rc_monthly',
            product: { identifier: 'wrong_monthly_product' },
          },
          {
            identifier: '$rc_annual',
            product: { identifier: 'fitmacros_premium_annual' },
          },
        ],
      },
      all: {},
    }, expected);

    expect(selection.valid).toBe(false);
    expect(selection.mismatchedProductIds).toEqual([
      'monthly:wrong_monthly_product!=fitmacros_premium_monthly',
    ]);
  });

  it('reads the configured premium entitlement from customer info without granting Firestore access itself', () => {
    expect(isRevenueCatEntitlementActive({
      entitlements: {
        active: {
          premium: { identifier: 'premium' },
        },
      },
    }, 'premium')).toBe(true);
    expect(isRevenueCatEntitlementActive({ entitlements: { active: {} } }, 'premium')).toBe(false);
  });

  it('maps common store/network failures to concise user copy', () => {
    expect(getRevenueCatUserMessage({ message: 'Network connection failed' }, 'Fallback')).toMatch(/connection/i);
    expect(getRevenueCatUserMessage({ message: 'Purchase not allowed' }, 'Fallback')).toMatch(/not available/i);
    expect(getRevenueCatUserMessage({ message: 'Unknown provider failure' }, 'Fallback')).toBe('Fallback');
  });
});
