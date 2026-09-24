import { Linking, Platform } from 'react-native';
import { useCallback, useEffect, useState } from 'react';




import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useBillingStore } from '@/stores/billingStore';
import { usePlanSummary, useRefreshBillingSnapshotAction } from '@/stores/billingStore.selectors';
import billingService from '@/platform/billing/billingService.native';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { trackEvent } from '@/lib/observability/analytics';
import { featureKeys, getFeatureDefinition } from '@/domain/features';
import { analyticsEvents } from '@/lib/observability/eventCatalog';
import type { RevenueCatBillingInterval, RevenueCatNativePlan } from '@/platform/billing/billingService.contract';


const nativeBillingProvider = billingService.implementation?.provider || null;

const PREMIUM_FEATURE_KEYS = Object.freeze([
  featureKeys.unlimitedHistory,
  featureKeys.charts,
  featureKeys.simulator,
  featureKeys.autoLog,
  featureKeys.foodPhotoScan,
  featureKeys.adFree,
]);

const PREMIUM_BENEFITS = Object.freeze(PREMIUM_FEATURE_KEYS.map((featureKey) => getFeatureDefinition(featureKey)));

function planLabel(interval: RevenueCatBillingInterval) {
  return interval === 'annual' ? 'Annual' : 'Monthly';
}

function buildSuccessMessage({ entitlementActive, backendPremium, restored = false }: { entitlementActive: boolean; backendPremium: boolean; restored?: boolean }) {
  if (backendPremium) return restored ? 'Premium purchases restored.' : 'Premium is active on your fitmacros account.';
  if (entitlementActive) return restored ? 'Purchase restored. Premium access is syncing to your fitmacros account.' : 'Purchase completed. Premium access is syncing to your fitmacros account.';
  return restored ? 'Restore completed. No active Premium purchase was found for this store account.' : 'Purchase completed. Premium access is still syncing to your fitmacros account.';
}

export default function useBillingExperience() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const plan = useBillingStore((state) => String(state.plan || 'free'));
  const status = useBillingStore((state) => String(state.subscriptionStatus || 'inactive'));
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const [plans, setPlans] = useState<readonly RevenueCatNativePlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plansError, setPlansError] = useState('');
  const [busyAction, setBusyAction] = useState<RevenueCatBillingInterval | 'restore' | ''>('');
  const [feedback, setFeedback] = useState('');

  const summary = usePlanSummary();
  const configured = billingService.status.available && Boolean(nativeBillingProvider);

  const loadPlans = useCallback(async () => {
    if (!uid || !nativeBillingProvider || !configured) {
      setPlans([]);
      setPlansLoading(false);
      setPlansError('Purchases are unavailable right now. Please try again later.');
      return;
    }

    setPlansLoading(true);
    setPlansError('');
    const result = await nativeBillingProvider.getPlans(uid);
    setPlansLoading(false);

    if (!result.ok) {
      setPlans([]);
      setPlansError(result.message || 'Premium plans are unavailable right now.');
      return;
    }
    setPlans(result.plans);
  }, [configured, uid]);

  useEffect(() => { void loadPlans(); }, [loadPlans]);

  const handlePurchase = useCallback(async (interval: RevenueCatBillingInterval) => {
    if (!uid || !nativeBillingProvider || !configured || busyAction || summary.isAdminAccess) return;
    setBusyAction(interval); setFeedback('');
    trackEvent(analyticsEvents.checkoutStarted, { source: 'revenuecat_native_checkout', plan: 'premium', billingInterval: interval });
    const result = await nativeBillingProvider.purchasePackage({ interval, appUserId: uid });
    setBusyAction('');
    if (!result.ok) {
      if (!result.cancelled) await triggerNativeHaptic('error');
      setFeedback(result.message || (result.cancelled ? 'Purchase cancelled.' : 'Purchase could not be completed.'));
      return;
    }
    await triggerNativeHaptic('success');
    const refreshed = await refreshBillingSnapshot(uid);
    const backendPremium = refreshed?.plan === 'premium';
    trackEvent(analyticsEvents.purchaseCompleted, { source: 'revenuecat_native_checkout', plan: 'premium', billingInterval: interval, entitlementActive: result.entitlementActive, backendPremium });
    setFeedback(buildSuccessMessage({ entitlementActive: result.entitlementActive, backendPremium }));
  }, [busyAction, configured, refreshBillingSnapshot, uid, summary.isAdminAccess]);

  const handleRestore = useCallback(async () => {
    if (!uid || !nativeBillingProvider || !configured || busyAction || summary.isAdminAccess) return;
    setBusyAction('restore'); setFeedback('');
    const result = await nativeBillingProvider.restorePurchases({ appUserId: uid });
    setBusyAction('');
    if (!result.ok) {
      await triggerNativeHaptic('error');
      setFeedback(result.message || 'Purchases could not be restored right now.');
      return;
    }
    const refreshed = await refreshBillingSnapshot(uid);
    const backendPremium = refreshed?.plan === 'premium';
    await triggerNativeHaptic(result.entitlementActive || backendPremium ? 'success' : 'selection');
    setFeedback(buildSuccessMessage({ entitlementActive: result.entitlementActive, backendPremium, restored: true }));
  }, [busyAction, configured, refreshBillingSnapshot, uid, summary.isAdminAccess]);

  return { status: summary.isAdminAccess ? 'Admin access' : plan === 'premium' ? 'Premium active' : status, description: 'More planning, automation, and analysis when you need it.', notice: '', terms: 'Prices, trial eligibility, and payment confirmation are handled by your device’s app store.', plans: plans.map(item => ({ key: item.interval, title: planLabel(item.interval), price: item.priceString, cadence: item.interval === 'annual' ? '/ year' : '/ month', description: item.description })), loading: plansLoading, error: plansError, feedback, busy: busyAction, disabled: !configured || summary.isAdminAccess, active: plan === 'premium', actionLabel: plan === 'premium' ? 'Manage subscription' : 'Subscribe', purchase: handlePurchase, manage: () => Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions'), restore: handleRestore, reload: loadPlans };
}
