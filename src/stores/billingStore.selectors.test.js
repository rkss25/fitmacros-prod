import { describe, expect, it, beforeEach } from 'vitest';

import { featureKeys } from '../domain/features';
import {
  selectFeatureAllowed,
  selectPlanSummary,
  selectPremiumGateState,
} from './billingStore.selectors';
import { useAuthStore } from './authStore';
import { useBillingStore } from './billingStore';

function resetStores({ admin = false, override = false, subscription = null } = {}) {
  useAuthStore.setState({
    adminClaims: { admin, adminRole: admin ? 'owner' : '', adminScopes: {} },
    adminPremiumOverrideEnabled: override,
  });

  useBillingStore.setState({
    subscription: subscription || {
      plan: 'free',
      status: 'free',
      entitlements: {},
    },
    billingReady: true,
    billingLoading: false,
    billingError: '',
  });
}

describe('billingStore selectors admin premium override', () => {
  beforeEach(() => {
    resetStores();
  });

  it('keeps premium features locked for normal free accounts', () => {
    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(false);
    expect(selectPlanSummary().isPremium).toBe(false);
    expect(selectPremiumGateState(featureKeys.simulator).locked).toBe(true);
  });

  it('unlocks premium features when the admin override is enabled', () => {
    resetStores({ admin: true, override: true });

    const planSummary = selectPlanSummary();
    const gateState = selectPremiumGateState(featureKeys.simulator);

    expect(planSummary.isPremium).toBe(true);
    expect(planSummary.isAdminOverride).toBe(true);
    expect(planSummary.label).toBe('Admin premium override');
    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(true);
    expect(gateState.locked).toBe(false);
    expect(gateState.ready).toBe(true);
    expect(gateState.isAdminOverride).toBe(true);
  });
});
