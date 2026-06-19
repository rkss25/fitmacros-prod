import { useMemo } from 'react';
import {
  buildClientPreviewSubscription,
  getFeatureAccessState,
  getPlanPresentation,
  getUsageAllowance,
  getUsageLimit,
  hasFeatureAccess,
} from '../domain/subscription';
import { PLAN_VALUES } from '../domain/features';
import {
  ADMIN_PLAN_SIMULATION_MODES,
  normalizeAdminPlanSimulationMode,
} from '../lib/admin/adminTestingOverrides';
import { useAuthStore } from './authStore';
import { useBillingStore } from './billingStore';

export const ACCESS_TIER_VALUES = {
  ADMIN: 'admin',
  PREMIUM: 'premium',
  FREE: 'free',
};

const ADMIN_SIMULATION_SOURCE = 'admin_plan_simulation';
const ADMIN_ACCESS_SOURCE = 'admin_role';
const ADMIN_ACCESS_LABEL = 'Admin access';
const ADMIN_PREMIUM_SIMULATION_LABEL = 'Admin premium simulation';
const ADMIN_FREE_SIMULATION_LABEL = 'Admin free simulation';

function selectIsAdmin() {
  return Boolean(useAuthStore.getState()?.adminClaims?.admin);
}

function selectAdminPlanSimulationMode() {
  const authState = useAuthStore.getState();
  if (!authState?.adminClaims?.admin) {
    return ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
  }

  return normalizeAdminPlanSimulationMode(authState.adminPlanSimulationMode);
}

function normalizePlanSimulationModeForAdmin(isAdmin, mode) {
  return isAdmin
    ? normalizeAdminPlanSimulationMode(mode)
    : ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
}

function getSimulationPlan(mode) {
  if (mode === ADMIN_PLAN_SIMULATION_MODES.PREMIUM) {
    return PLAN_VALUES.PREMIUM;
  }

  if (mode === ADMIN_PLAN_SIMULATION_MODES.FREE) {
    return PLAN_VALUES.FREE;
  }

  return '';
}

function getAccessTierFromPlan(plan) {
  return plan === PLAN_VALUES.PREMIUM
    ? ACCESS_TIER_VALUES.PREMIUM
    : ACCESS_TIER_VALUES.FREE;
}

function buildPreviewSubscription(subscription, plan) {
  return buildClientPreviewSubscription({
    ...subscription,
    plan,
    status: plan === PLAN_VALUES.PREMIUM ? 'active' : 'free',
    entitlements: {},
  });
}

function resolveEffectiveBillingContext(subscription, { isAdmin = selectIsAdmin(), mode = selectAdminPlanSimulationMode() } = {}) {
  const adminPlanSimulationMode = normalizePlanSimulationModeForAdmin(isAdmin, mode);
  const simulationPlan = getSimulationPlan(adminPlanSimulationMode);

  if (simulationPlan) {
    return {
      effectiveSubscription: buildPreviewSubscription(subscription, simulationPlan),
      source: ADMIN_SIMULATION_SOURCE,
      accessTier: getAccessTierFromPlan(simulationPlan),
      billingPlan: subscription?.plan || PLAN_VALUES.FREE,
      adminPlanSimulationMode,
      isAdminAccess: false,
      isAdminOverride: simulationPlan === PLAN_VALUES.PREMIUM,
      isAdminPlanSimulation: true,
      label: simulationPlan === PLAN_VALUES.PREMIUM
        ? ADMIN_PREMIUM_SIMULATION_LABEL
        : ADMIN_FREE_SIMULATION_LABEL,
    };
  }

  if (isAdmin) {
    return {
      effectiveSubscription: buildPreviewSubscription(subscription, PLAN_VALUES.PREMIUM),
      source: ADMIN_ACCESS_SOURCE,
      accessTier: ACCESS_TIER_VALUES.ADMIN,
      billingPlan: subscription?.plan || PLAN_VALUES.FREE,
      adminPlanSimulationMode,
      isAdminAccess: true,
      isAdminOverride: false,
      isAdminPlanSimulation: false,
      label: ADMIN_ACCESS_LABEL,
    };
  }

  return {
    effectiveSubscription: subscription,
    source: '',
    accessTier: getAccessTierFromPlan(subscription?.plan),
    billingPlan: subscription?.plan || PLAN_VALUES.FREE,
    adminPlanSimulationMode,
    isAdminAccess: false,
    isAdminOverride: false,
    isAdminPlanSimulation: false,
    label: '',
  };
}

function decoratePlanSummary(summary, context = resolveEffectiveBillingContext()) {
  if (!context.isAdminAccess && !context.isAdminPlanSimulation) {
    return {
      ...summary,
      accessTier: context.accessTier,
      billingPlan: context.billingPlan,
      adminPlanSimulationMode: context.adminPlanSimulationMode,
      isAdminAccess: false,
      isAdminOverride: false,
      isAdminPlanSimulation: false,
    };
  }

  return {
    ...summary,
    label: context.label || summary.label,
    source: context.source || summary.source,
    accessMode: context.source || summary.accessMode,
    accessTier: context.accessTier,
    billingPlan: context.billingPlan,
    adminPlanSimulationMode: context.adminPlanSimulationMode,
    isAdminAccess: context.isAdminAccess,
    isAdminOverride: context.isAdminOverride,
    isAdminPlanSimulation: context.isAdminPlanSimulation,
  };
}

function decorateFeatureAccess(access, context = resolveEffectiveBillingContext()) {
  if (!context.isAdminAccess && !context.isAdminPlanSimulation) {
    return {
      ...access,
      accessTier: context.accessTier,
      billingPlan: context.billingPlan,
      adminPlanSimulationMode: context.adminPlanSimulationMode,
      isAdminAccess: false,
      isAdminOverride: false,
      isAdminPlanSimulation: false,
    };
  }

  return {
    ...access,
    source: context.source || access.source,
    accessMode: context.source || access.accessMode,
    accessTier: context.accessTier,
    billingPlan: context.billingPlan,
    adminPlanSimulationMode: context.adminPlanSimulationMode,
    isAdminAccess: context.isAdminAccess,
    isAdminOverride: context.isAdminOverride,
    isAdminPlanSimulation: context.isAdminPlanSimulation,
  };
}

export function selectBillingSubscription() {
  return useBillingStore.getState().subscription;
}

export function selectBillingLoading() {
  return Boolean(useBillingStore.getState().billingLoading);
}

export function selectBillingReady() {
  return Boolean(useBillingStore.getState().billingReady);
}

export function selectBillingError() {
  return useBillingStore.getState().billingError || '';
}

export function selectBillingStatusNotice() {
  return useBillingStore.getState().billingStatusNotice || '';
}

export function selectBillingConnectionState() {
  return useBillingStore.getState().billingConnectionState || 'idle';
}

export function selectPlanSummary() {
  const context = resolveEffectiveBillingContext(useBillingStore.getState().subscription);
  return decoratePlanSummary(getPlanPresentation(context.effectiveSubscription), context);
}

export function selectFeatureAccess(featureKey) {
  const context = resolveEffectiveBillingContext(useBillingStore.getState().subscription);
  return decorateFeatureAccess(getFeatureAccessState(context.effectiveSubscription, featureKey), context);
}

export function selectFeatureAllowed(featureKey) {
  const context = resolveEffectiveBillingContext(useBillingStore.getState().subscription);
  return hasFeatureAccess(context.effectiveSubscription, featureKey);
}

export function selectPremiumGateState(featureKey) {
  const state = useBillingStore.getState();
  const context = resolveEffectiveBillingContext(state.subscription);
  const access = decorateFeatureAccess(getFeatureAccessState(context.effectiveSubscription, featureKey), context);
  const roleOrSimulationActive = context.isAdminAccess || context.isAdminPlanSimulation;
  const ready = roleOrSimulationActive ? true : Boolean(state.billingReady);
  const loading = roleOrSimulationActive ? false : Boolean(state.billingLoading);

  return {
    ...access,
    ready,
    loading,
    pending: !ready || loading,
    locked: ready && !access.allowed,
    error: roleOrSimulationActive ? '' : state.billingError || '',
  };
}

export function selectUsageLimit(featureKey) {
  const context = resolveEffectiveBillingContext(useBillingStore.getState().subscription);
  return getUsageLimit(context.effectiveSubscription, featureKey);
}

export function selectUsageState(featureKey, currentUsage = 0) {
  const context = resolveEffectiveBillingContext(useBillingStore.getState().subscription);
  return getUsageAllowance(context.effectiveSubscription, featureKey, currentUsage);
}

export function useBillingSubscription() {
  return useBillingStore((state) => state.subscription);
}

export function useBillingLoading() {
  return useBillingStore((state) => Boolean(state.billingLoading));
}

export function useBillingReady() {
  return useBillingStore((state) => Boolean(state.billingReady));
}

export function useBillingError() {
  return useBillingStore((state) => state.billingError || '');
}

export function useBillingStatusNotice() {
  return useBillingStore((state) => state.billingStatusNotice || '');
}

export function useBillingConnectionState() {
  return useBillingStore((state) => state.billingConnectionState || 'idle');
}

function useAdminBillingContext(subscription) {
  const isAdmin = useAuthStore((state) => Boolean(state.adminClaims?.admin));
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(
    () => resolveEffectiveBillingContext(subscription, { isAdmin, mode: adminPlanSimulationMode }),
    [adminPlanSimulationMode, isAdmin, subscription]
  );
}

export function usePlanSummary() {
  const subscription = useBillingSubscription();
  const context = useAdminBillingContext(subscription);

  return useMemo(
    () => decoratePlanSummary(getPlanPresentation(context.effectiveSubscription), context),
    [context]
  );
}

export function useFeatureAccess(featureKey) {
  const subscription = useBillingSubscription();
  const context = useAdminBillingContext(subscription);

  return useMemo(
    () => decorateFeatureAccess(getFeatureAccessState(context.effectiveSubscription, featureKey), context),
    [context, featureKey]
  );
}

export function useFeatureAllowed(featureKey) {
  const subscription = useBillingSubscription();
  const context = useAdminBillingContext(subscription);

  return useMemo(
    () => hasFeatureAccess(context.effectiveSubscription, featureKey),
    [context, featureKey]
  );
}

export function usePremiumGateState(featureKey) {
  const subscription = useBillingSubscription();
  const ready = useBillingReady();
  const loading = useBillingLoading();
  const error = useBillingError();
  const context = useAdminBillingContext(subscription);

  return useMemo(() => {
    const access = decorateFeatureAccess(getFeatureAccessState(context.effectiveSubscription, featureKey), context);
    const roleOrSimulationActive = context.isAdminAccess || context.isAdminPlanSimulation;
    const effectiveReady = roleOrSimulationActive ? true : ready;
    const effectiveLoading = roleOrSimulationActive ? false : loading;

    return {
      ...access,
      ready: effectiveReady,
      loading: effectiveLoading,
      pending: !effectiveReady || effectiveLoading,
      locked: effectiveReady && !access.allowed,
      error: roleOrSimulationActive ? '' : error,
    };
  }, [context, error, featureKey, loading, ready]);
}

export function useUsageLimit(featureKey) {
  const subscription = useBillingSubscription();
  const context = useAdminBillingContext(subscription);

  return useMemo(
    () => getUsageLimit(context.effectiveSubscription, featureKey),
    [context, featureKey]
  );
}

export function useUsageState(featureKey, currentUsage = 0) {
  const subscription = useBillingSubscription();
  const context = useAdminBillingContext(subscription);

  return useMemo(
    () => getUsageAllowance(context.effectiveSubscription, featureKey, currentUsage),
    [context, featureKey, currentUsage]
  );
}

export function useStartBillingListenerAction() {
  return useBillingStore((state) => state.startBillingListener);
}

export function useStopBillingListenerAction() {
  return useBillingStore((state) => state.stopBillingListener);
}

export function useSetSubscriptionAction() {
  return useBillingStore((state) => state.setSubscription);
}

export function useSetPreviewSubscriptionAction() {
  return useBillingStore((state) => state.setPreviewSubscription);
}

export function useTrackPremiumGateViewAction() {
  return useBillingStore((state) => state.trackPremiumGateView);
}

export function useTrackPremiumUpgradeClickAction() {
  return useBillingStore((state) => state.trackPremiumUpgradeClick);
}

export function usePlanKey() {
  return useBillingStore((state) => state.plan);
}

export function useRefreshBillingSnapshotAction() {
  return useBillingStore((state) => state.refreshBillingSnapshot);
}

export function useResetBillingAction() {
  return useBillingStore((state) => state.resetBilling);
}

export function useDismissBillingStatusNoticeAction() {
  return useBillingStore((state) => state.dismissBillingStatusNotice);
}
