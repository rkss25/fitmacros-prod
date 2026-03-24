import { useMemo } from 'react';
import {
  getFeatureAccessState,
  getPlanPresentation,
  getUsageAllowance,
  getUsageLimit,
  hasFeatureAccess,
} from '../domain/subscription';
import { useBillingStore } from './billingStore';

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

export function selectPlanSummary() {
  return getPlanPresentation(useBillingStore.getState().subscription);
}

export function selectFeatureAccess(featureKey) {
  return getFeatureAccessState(
    useBillingStore.getState().subscription,
    featureKey
  );
}

export function selectFeatureAllowed(featureKey) {
  return hasFeatureAccess(useBillingStore.getState().subscription, featureKey);
}

export function selectUsageLimit(featureKey) {
  return getUsageLimit(useBillingStore.getState().subscription, featureKey);
}

export function selectUsageState(featureKey, currentUsage = 0) {
  return getUsageAllowance(
    useBillingStore.getState().subscription,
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

export function usePlanSummary() {
  const subscription = useBillingSubscription();

  return useMemo(() => getPlanPresentation(subscription), [subscription]);
}

export function useFeatureAccess(featureKey) {
  const subscription = useBillingSubscription();

  return useMemo(
    () => getFeatureAccessState(subscription, featureKey),
    [subscription, featureKey]
  );
}

export function useFeatureAllowed(featureKey) {
  const subscription = useBillingSubscription();

  return useMemo(
    () => hasFeatureAccess(subscription, featureKey),
    [subscription, featureKey]
  );
}

export function useUsageLimit(featureKey) {
  const subscription = useBillingSubscription();

  return useMemo(
    () => getUsageLimit(subscription, featureKey),
    [subscription, featureKey]
  );
}

export function useUsageState(featureKey, currentUsage = 0) {
  const subscription = useBillingSubscription();

  return useMemo(
    () => getUsageAllowance(subscription, featureKey, currentUsage),
    [subscription, featureKey, currentUsage]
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

// FILE: /src/stores/billingStore.selectors.j
