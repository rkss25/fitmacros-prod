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
import { useAuthStore } from './authStore';
import { useBillingStore } from './billingStore';

const ADMIN_OVERRIDE_SOURCE = 'admin_override';
const ADMIN_OVERRIDE_LABEL = 'Admin premium override';

function selectAdminPremiumOverrideState() {
  const authState = useAuthStore.getState();
  return Boolean(authState?.adminClaims?.admin && authState?.adminPremiumOverrideEnabled);
}

function buildEffectiveSubscription(subscription) {
  if (!selectAdminPremiumOverrideState()) {
    return subscription;
  }

  return buildClientPreviewSubscription({
    ...subscription,
    plan: PLAN_VALUES.PREMIUM,
  });
}

function decoratePlanSummary(summary) {
  if (!selectAdminPremiumOverrideState()) {
    return {
      ...summary,
      isAdminOverride: false,
    };
  }

  return {
    ...summary,
    label: ADMIN_OVERRIDE_LABEL,
    source: ADMIN_OVERRIDE_SOURCE,
    accessMode: ADMIN_OVERRIDE_SOURCE,
    isAdminOverride: true,
  };
}

function decorateFeatureAccess(access) {
  if (!selectAdminPremiumOverrideState()) {
    return {
      ...access,
      isAdminOverride: false,
    };
  }

  return {
    ...access,
    source: ADMIN_OVERRIDE_SOURCE,
    accessMode: ADMIN_OVERRIDE_SOURCE,
    isAdminOverride: true,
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
  const overrideActive = selectAdminPremiumOverrideState();
  const ready = overrideActive ? true : Boolean(state.billingReady);
  const loading = overrideActive ? false : Boolean(state.billingLoading);

  return {
    ...access,
    ready,
    loading,
    pending: !ready || loading,
    locked: ready && !access.allowed,
    error: overrideActive ? '' : state.billingError || '',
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
  const adminPremiumOverrideEnabled = useAuthStore(
    (state) => Boolean(state.adminClaims?.admin && state.adminPremiumOverrideEnabled)
  );

  return useMemo(() => {
    const effectiveSubscription = adminPremiumOverrideEnabled
      ? buildClientPreviewSubscription({ ...subscription, plan: PLAN_VALUES.PREMIUM })
      : subscription;

    return decoratePlanSummary(getPlanPresentation(effectiveSubscription));
  }, [adminPremiumOverrideEnabled, subscription]);
}

export function useFeatureAccess(featureKey) {
  const subscription = useBillingSubscription();
  const adminPremiumOverrideEnabled = useAuthStore(
    (state) => Boolean(state.adminClaims?.admin && state.adminPremiumOverrideEnabled)
  );

  return useMemo(() => {
    const effectiveSubscription = adminPremiumOverrideEnabled
      ? buildClientPreviewSubscription({ ...subscription, plan: PLAN_VALUES.PREMIUM })
      : subscription;

    return decorateFeatureAccess(getFeatureAccessState(effectiveSubscription, featureKey));
  }, [adminPremiumOverrideEnabled, subscription, featureKey]);
}

export function useFeatureAllowed(featureKey) {
  const subscription = useBillingSubscription();
  const adminPremiumOverrideEnabled = useAuthStore(
    (state) => Boolean(state.adminClaims?.admin && state.adminPremiumOverrideEnabled)
  );

  return useMemo(() => {
    const effectiveSubscription = adminPremiumOverrideEnabled
      ? buildClientPreviewSubscription({ ...subscription, plan: PLAN_VALUES.PREMIUM })
      : subscription;

    return hasFeatureAccess(effectiveSubscription, featureKey);
  }, [adminPremiumOverrideEnabled, subscription, featureKey]);
}

export function usePremiumGateState(featureKey) {
  const subscription = useBillingSubscription();
  const ready = useBillingReady();
  const loading = useBillingLoading();
  const error = useBillingError();
  const adminPremiumOverrideEnabled = useAuthStore(
    (state) => Boolean(state.adminClaims?.admin && state.adminPremiumOverrideEnabled)
  );

  return useMemo(() => {
    const effectiveSubscription = adminPremiumOverrideEnabled
      ? buildClientPreviewSubscription({ ...subscription, plan: PLAN_VALUES.PREMIUM })
      : subscription;
    const access = decorateFeatureAccess(getFeatureAccessState(effectiveSubscription, featureKey));
    const effectiveReady = adminPremiumOverrideEnabled ? true : ready;
    const effectiveLoading = adminPremiumOverrideEnabled ? false : loading;

    return {
      ...access,
      ready: effectiveReady,
      loading: effectiveLoading,
      pending: !effectiveReady || effectiveLoading,
      locked: effectiveReady && !access.allowed,
      error: adminPremiumOverrideEnabled ? '' : error,
    };
  }, [adminPremiumOverrideEnabled, error, featureKey, loading, ready, subscription]);
}

export function useUsageLimit(featureKey) {
  const subscription = useBillingSubscription();
  const adminPremiumOverrideEnabled = useAuthStore(
    (state) => Boolean(state.adminClaims?.admin && state.adminPremiumOverrideEnabled)
  );

  return useMemo(() => {
    const effectiveSubscription = adminPremiumOverrideEnabled
      ? buildClientPreviewSubscription({ ...subscription, plan: PLAN_VALUES.PREMIUM })
      : subscription;

    return getUsageLimit(effectiveSubscription, featureKey);
  }, [adminPremiumOverrideEnabled, subscription, featureKey]);
}

export function useUsageState(featureKey, currentUsage = 0) {
  const subscription = useBillingSubscription();
  const adminPremiumOverrideEnabled = useAuthStore(
    (state) => Boolean(state.adminClaims?.admin && state.adminPremiumOverrideEnabled)
  );

  return useMemo(() => {
    const effectiveSubscription = adminPremiumOverrideEnabled
      ? buildClientPreviewSubscription({ ...subscription, plan: PLAN_VALUES.PREMIUM })
      : subscription;

    return getUsageAllowance(effectiveSubscription, featureKey, currentUsage);
  }, [adminPremiumOverrideEnabled, subscription, featureKey, currentUsage]);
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
