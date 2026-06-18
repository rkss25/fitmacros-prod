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

const ADMIN_SIMULATION_SOURCE = 'admin_plan_simulation';
const ADMIN_PREMIUM_SIMULATION_LABEL = 'Admin premium simulation';
const ADMIN_FREE_SIMULATION_LABEL = 'Admin free simulation';

function selectAdminPlanSimulationMode() {
  const authState = useAuthStore.getState();
  if (!authState?.adminClaims?.admin) {
    return ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
  }

  return normalizeAdminPlanSimulationMode(authState.adminPlanSimulationMode);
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

function getAdminSimulationMeta(mode) {
  if (mode === ADMIN_PLAN_SIMULATION_MODES.PREMIUM) {
    return {
      label: ADMIN_PREMIUM_SIMULATION_LABEL,
      mode,
      isAdminOverride: true,
      isAdminPlanSimulation: true,
    };
  }

  if (mode === ADMIN_PLAN_SIMULATION_MODES.FREE) {
    return {
      label: ADMIN_FREE_SIMULATION_LABEL,
      mode,
      isAdminOverride: false,
      isAdminPlanSimulation: true,
    };
  }

  return {
    label: '',
    mode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
    isAdminOverride: false,
    isAdminPlanSimulation: false,
  };
}

function buildEffectiveSubscription(subscription) {
  const mode = selectAdminPlanSimulationMode();
  const simulationPlan = getSimulationPlan(mode);

  if (!simulationPlan) {
    return subscription;
  }

  return buildClientPreviewSubscription({
    ...subscription,
    plan: simulationPlan,
    status: simulationPlan === PLAN_VALUES.PREMIUM ? 'active' : 'free',
    entitlements: {},
  });
}

function decoratePlanSummary(summary) {
  const mode = selectAdminPlanSimulationMode();
  const simulationMeta = getAdminSimulationMeta(mode);

  if (!simulationMeta.isAdminPlanSimulation) {
    return {
      ...summary,
      adminPlanSimulationMode: mode,
      isAdminOverride: false,
      isAdminPlanSimulation: false,
    };
  }

  return {
    ...summary,
    label: simulationMeta.label,
    source: ADMIN_SIMULATION_SOURCE,
    accessMode: ADMIN_SIMULATION_SOURCE,
    adminPlanSimulationMode: mode,
    isAdminOverride: simulationMeta.isAdminOverride,
    isAdminPlanSimulation: true,
  };
}

function decorateFeatureAccess(access) {
  const mode = selectAdminPlanSimulationMode();
  const simulationMeta = getAdminSimulationMeta(mode);

  if (!simulationMeta.isAdminPlanSimulation) {
    return {
      ...access,
      adminPlanSimulationMode: mode,
      isAdminOverride: false,
      isAdminPlanSimulation: false,
    };
  }

  return {
    ...access,
    source: ADMIN_SIMULATION_SOURCE,
    accessMode: ADMIN_SIMULATION_SOURCE,
    adminPlanSimulationMode: mode,
    isAdminOverride: simulationMeta.isAdminOverride,
    isAdminPlanSimulation: true,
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
  return decoratePlanSummary(getPlanPresentation(buildEffectiveSubscription(useBillingStore.getState().subscription)));
}

export function selectFeatureAccess(featureKey) {
  return decorateFeatureAccess(
    getFeatureAccessState(buildEffectiveSubscription(useBillingStore.getState().subscription), featureKey)
  );
}

export function selectFeatureAllowed(featureKey) {
  return hasFeatureAccess(buildEffectiveSubscription(useBillingStore.getState().subscription), featureKey);
}

export function selectPremiumGateState(featureKey) {
  const state = useBillingStore.getState();
  const access = decorateFeatureAccess(
    getFeatureAccessState(buildEffectiveSubscription(state.subscription), featureKey)
  );
  const simulationActive = selectAdminPlanSimulationMode() !== ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
  const ready = simulationActive ? true : Boolean(state.billingReady);
  const loading = simulationActive ? false : Boolean(state.billingLoading);

  return {
    ...access,
    ready,
    loading,
    pending: !ready || loading,
    locked: ready && !access.allowed,
    error: simulationActive ? '' : state.billingError || '',
  };
}

export function selectUsageLimit(featureKey) {
  return getUsageLimit(buildEffectiveSubscription(useBillingStore.getState().subscription), featureKey);
}

export function selectUsageState(featureKey, currentUsage = 0) {
  return getUsageAllowance(
    buildEffectiveSubscription(useBillingStore.getState().subscription),
    featureKey,
    currentUsage
  );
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

export function usePlanSummary() {
  const subscription = useBillingSubscription();
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(() => {
    const effectiveSubscription = getSimulationPlan(adminPlanSimulationMode)
      ? buildClientPreviewSubscription({
          ...subscription,
          plan: getSimulationPlan(adminPlanSimulationMode),
          status: getSimulationPlan(adminPlanSimulationMode) === PLAN_VALUES.PREMIUM ? 'active' : 'free',
          entitlements: {},
        })
      : subscription;

    return decoratePlanSummary(getPlanPresentation(effectiveSubscription));
  }, [adminPlanSimulationMode, subscription]);
}

export function useFeatureAccess(featureKey) {
  const subscription = useBillingSubscription();
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(() => {
    const effectiveSubscription = getSimulationPlan(adminPlanSimulationMode)
      ? buildClientPreviewSubscription({
          ...subscription,
          plan: getSimulationPlan(adminPlanSimulationMode),
          status: getSimulationPlan(adminPlanSimulationMode) === PLAN_VALUES.PREMIUM ? 'active' : 'free',
          entitlements: {},
        })
      : subscription;

    return decorateFeatureAccess(getFeatureAccessState(effectiveSubscription, featureKey));
  }, [adminPlanSimulationMode, subscription, featureKey]);
}

export function useFeatureAllowed(featureKey) {
  const subscription = useBillingSubscription();
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(() => {
    const effectiveSubscription = getSimulationPlan(adminPlanSimulationMode)
      ? buildClientPreviewSubscription({
          ...subscription,
          plan: getSimulationPlan(adminPlanSimulationMode),
          status: getSimulationPlan(adminPlanSimulationMode) === PLAN_VALUES.PREMIUM ? 'active' : 'free',
          entitlements: {},
        })
      : subscription;

    return hasFeatureAccess(effectiveSubscription, featureKey);
  }, [adminPlanSimulationMode, subscription, featureKey]);
}

export function usePremiumGateState(featureKey) {
  const subscription = useBillingSubscription();
  const ready = useBillingReady();
  const loading = useBillingLoading();
  const error = useBillingError();
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(() => {
    const effectiveSubscription = getSimulationPlan(adminPlanSimulationMode)
      ? buildClientPreviewSubscription({
          ...subscription,
          plan: getSimulationPlan(adminPlanSimulationMode),
          status: getSimulationPlan(adminPlanSimulationMode) === PLAN_VALUES.PREMIUM ? 'active' : 'free',
          entitlements: {},
        })
      : subscription;
    const access = decorateFeatureAccess(getFeatureAccessState(effectiveSubscription, featureKey));
    const effectiveReady = getSimulationPlan(adminPlanSimulationMode) ? true : ready;
    const effectiveLoading = getSimulationPlan(adminPlanSimulationMode) ? false : loading;

    return {
      ...access,
      ready: effectiveReady,
      loading: effectiveLoading,
      pending: !effectiveReady || effectiveLoading,
      locked: effectiveReady && !access.allowed,
      error: getSimulationPlan(adminPlanSimulationMode) ? '' : error,
    };
  }, [adminPlanSimulationMode, error, featureKey, loading, ready, subscription]);
}

export function useUsageLimit(featureKey) {
  const subscription = useBillingSubscription();
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(() => {
    const effectiveSubscription = getSimulationPlan(adminPlanSimulationMode)
      ? buildClientPreviewSubscription({
          ...subscription,
          plan: getSimulationPlan(adminPlanSimulationMode),
          status: getSimulationPlan(adminPlanSimulationMode) === PLAN_VALUES.PREMIUM ? 'active' : 'free',
          entitlements: {},
        })
      : subscription;

    return getUsageLimit(effectiveSubscription, featureKey);
  }, [adminPlanSimulationMode, subscription, featureKey]);
}

export function useUsageState(featureKey, currentUsage = 0) {
  const subscription = useBillingSubscription();
  const adminPlanSimulationMode = useAuthStore((state) =>
    state.adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(state.adminPlanSimulationMode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );

  return useMemo(() => {
    const effectiveSubscription = getSimulationPlan(adminPlanSimulationMode)
      ? buildClientPreviewSubscription({
          ...subscription,
          plan: getSimulationPlan(adminPlanSimulationMode),
          status: getSimulationPlan(adminPlanSimulationMode) === PLAN_VALUES.PREMIUM ? 'active' : 'free',
          entitlements: {},
        })
      : subscription;

    return getUsageAllowance(effectiveSubscription, featureKey, currentUsage);
  }, [adminPlanSimulationMode, subscription, featureKey, currentUsage]);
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

// FILE: /src/stores/billingStore.selectors.j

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
