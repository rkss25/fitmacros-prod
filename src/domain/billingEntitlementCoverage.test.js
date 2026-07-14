import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

import { PLAN_VALUES, featureKeys, getPlanEntitlements } from './features';

const require = createRequire(import.meta.url);
const {
  BILLING_ENTITLEMENT_KEYS,
  PREMIUM_ENTITLEMENTS,
  FREE_ENTITLEMENTS,
} = require('../../functions/billingEntitlements.js');

describe('billing entitlement coverage', () => {
  it('keeps backend billing entitlement keys aligned with the frontend feature catalog', () => {
    expect(BILLING_ENTITLEMENT_KEYS).toEqual(Object.values(featureKeys));
    expect(Object.keys(PREMIUM_ENTITLEMENTS)).toEqual(Object.values(featureKeys));
    expect(Object.keys(FREE_ENTITLEMENTS)).toEqual(Object.values(featureKeys));
  });

  it('keeps backend premium/free entitlement values aligned with frontend plan defaults', () => {
    expect(PREMIUM_ENTITLEMENTS).toEqual(
      getPlanEntitlements(PLAN_VALUES.PREMIUM)
    );
    expect(FREE_ENTITLEMENTS).toEqual(getPlanEntitlements(PLAN_VALUES.FREE));
  });
});
