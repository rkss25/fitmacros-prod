import { describe, expect, it, beforeEach } from 'vitest';

import { featureKeys } from '../domain/features';
import { ADMIN_PLAN_SIMULATION_MODES } from '../lib/admin/adminTestingOverrides';
import {
  ACCESS_TIER_VALUES,
  selectFeatureAllowed,
  selectPlanSummary,
  selectPremiumGateState,
} from './billingStore.selectors';
import { useAuthStore } from './authStore';
import { useBillingStore } from './billingStore';

function resetStores({ admin = false, simulationMode = ADMIN_PLAN_SIMULATION_MODES.ACTUAL, subscription = null } = {}) {
  useAuthStore.setState({
    adminClaims: { admin, adminRole: admin ? 'owner' : '', adminScopes: {} },
    adminPlanSimulationMode: simulationMode,
    adminPremiumOverrideEnabled: simulationMode === ADMIN_PLAN_SIMULATION_MODES.PREMIUM,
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

describe('billingStore selectors admin access tier and plan simulation', () => {
  beforeEach(() => {
    resetStores();
  });

  it('keeps premium features locked for normal free accounts', () => {
    const planSummary = selectPlanSummary();

    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(false);
    expect(planSummary.isPremium).toBe(false);
    expect(planSummary.accessTier).toBe(ACCESS_TIER_VALUES.FREE);
    expect(selectPremiumGateState(featureKeys.simulator).locked).toBe(true);
  });

  it('treats Admin Actual mode as role-based full access without changing billing plan', () => {
    resetStores({
      admin: true,
      simulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
      subscription: {
        plan: 'free',
        status: 'free',
        entitlements: {},
      },
    });

    const planSummary = selectPlanSummary();
    const gateState = selectPremiumGateState(featureKeys.simulator);

    expect(planSummary.isPremium).toBe(true);
    expect(planSummary.accessTier).toBe(ACCESS_TIER_VALUES.ADMIN);
    expect(planSummary.billingPlan).toBe('free');
    expect(planSummary.isAdminAccess).toBe(true);
    expect(planSummary.isAdminOverride).toBe(false);
    expect(planSummary.isAdminPlanSimulation).toBe(false);
    expect(planSummary.label).toBe('Admin access');
    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(true);
    expect(gateState.allowed).toBe(true);
    expect(gateState.locked).toBe(false);
    expect(gateState.ready).toBe(true);
  });

  it('unlocks premium features when the admin premium simulation is enabled', () => {
    resetStores({ admin: true, simulationMode: ADMIN_PLAN_SIMULATION_MODES.PREMIUM });

    const planSummary = selectPlanSummary();
    const gateState = selectPremiumGateState(featureKeys.simulator);

    expect(planSummary.isPremium).toBe(true);
    expect(planSummary.accessTier).toBe(ACCESS_TIER_VALUES.PREMIUM);
    expect(planSummary.billingPlan).toBe('free');
    expect(planSummary.isAdminAccess).toBe(false);
    expect(planSummary.isAdminOverride).toBe(true);
    expect(planSummary.isAdminPlanSimulation).toBe(true);
    expect(planSummary.label).toBe('Admin premium simulation');
    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(true);
    expect(gateState.locked).toBe(false);
    expect(gateState.ready).toBe(true);
    expect(gateState.isAdminOverride).toBe(true);
  });

  it('locks premium features when an admin simulates the free plan', () => {
    resetStores({
      admin: true,
      simulationMode: ADMIN_PLAN_SIMULATION_MODES.FREE,
      subscription: {
        plan: 'premium',
        status: 'trialing',
        entitlements: { [featureKeys.simulator]: true },
      },
    });

    const planSummary = selectPlanSummary();
    const gateState = selectPremiumGateState(featureKeys.simulator);

    expect(planSummary.isPremium).toBe(false);
    expect(planSummary.accessTier).toBe(ACCESS_TIER_VALUES.FREE);
    expect(planSummary.billingPlan).toBe('premium');
    expect(planSummary.isAdminAccess).toBe(false);
    expect(planSummary.isAdminPlanSimulation).toBe(true);
    expect(planSummary.label).toBe('Admin free simulation');
    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(false);
    expect(gateState.locked).toBe(true);
    expect(gateState.ready).toBe(true);
  });

  it('does not let non-admin users spoof Premium through simulation state', () => {
    resetStores({
      admin: false,
      simulationMode: ADMIN_PLAN_SIMULATION_MODES.PREMIUM,
      subscription: {
        plan: 'free',
        status: 'free',
        entitlements: {},
      },
    });

    const planSummary = selectPlanSummary();
    const gateState = selectPremiumGateState(featureKeys.simulator);

    expect(planSummary.isPremium).toBe(false);
    expect(planSummary.accessTier).toBe(ACCESS_TIER_VALUES.FREE);
    expect(planSummary.isAdminAccess).toBe(false);
    expect(planSummary.isAdminPlanSimulation).toBe(false);
    expect(selectFeatureAllowed(featureKeys.simulator)).toBe(false);
    expect(gateState.allowed).toBe(false);
    expect(gateState.locked).toBe(true);
  });
});
