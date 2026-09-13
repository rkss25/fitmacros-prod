import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useBillingStore } from '@/stores/billingStore';
import { useRefreshBillingSnapshotAction } from '@/stores/billingStore.selectors';
import billingService from '@/platform/billing/billingService.native';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { trackEvent } from '@/lib/observability/analytics';
import { featureKeys, getFeatureDefinition } from '@/domain/features';
import { analyticsEvents } from '@/lib/observability/eventCatalog';
import type {
  RevenueCatBillingInterval,
  RevenueCatNativePlan,
} from '@/platform/billing/billingService.contract';
import { NativeMetricGrid, NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

const nativeBillingProvider = billingService.implementation?.provider || null;
const nativeBillingPolicy = billingService.implementation?.runtime.getBillingRuntimePolicy() || {};

const PREMIUM_FEATURE_KEYS = Object.freeze([
  featureKeys.unlimitedHistory,
  featureKeys.charts,
  featureKeys.simulator,
  featureKeys.autoLog,
  featureKeys.foodPhotoScan,
  featureKeys.adFree,
]);

const PREMIUM_BENEFITS = Object.freeze(
  PREMIUM_FEATURE_KEYS.map((featureKey) => getFeatureDefinition(featureKey)),
);

function planLabel(interval: RevenueCatBillingInterval) {
  return interval === 'annual' ? 'Annual' : 'Monthly';
}

function buildSuccessMessage({
  entitlementActive,
  backendPremium,
  restored = false,
}: {
  entitlementActive: boolean;
  backendPremium: boolean;
  restored?: boolean;
}) {
  if (backendPremium) {
    return restored ? 'Premium purchases restored.' : 'Premium is active on your fitmacros account.';
  }

  if (entitlementActive) {
    return restored
      ? 'Purchase restored. Premium access is syncing to your fitmacros account.'
      : 'Purchase completed. Premium access is syncing to your fitmacros account.';
  }

  return restored
    ? 'Restore completed. No active Premium entitlement was returned for this store account.'
    : 'Purchase completed. fitmacros is waiting for the verified Premium entitlement sync.';
}

export default function PremiumNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const plan = useBillingStore((state) => String(state.plan || 'free'));
  const status = useBillingStore((state) => String(state.subscriptionStatus || 'inactive'));
  const verified = useBillingStore((state) => Boolean(state.billingVerified));
  const source = useBillingStore((state) => String(state.entitlementSource || 'none'));
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const [plans, setPlans] = useState<readonly RevenueCatNativePlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plansError, setPlansError] = useState('');
  const [busyAction, setBusyAction] = useState<RevenueCatBillingInterval | 'restore' | ''>('');
  const [feedback, setFeedback] = useState('');

  const configured = billingService.status.available && Boolean(nativeBillingProvider);
  const configuration = useMemo(
    () => nativeBillingProvider?.getConfiguration() || null,
    [],
  );

  const loadPlans = useCallback(async () => {
    if (!uid || !nativeBillingProvider || !configured) {
      setPlans([]);
      setPlansLoading(false);
      setPlansError(
        billingService.status.reason || 'Store billing is unavailable in this build.',
      );
      return;
    }

    setPlansLoading(true);
    setPlansError('');

    const result = await nativeBillingProvider.getPlans(uid);
    setPlansLoading(false);

    if (!result.ok) {
      setPlans([]);
      setPlansError(result.message || 'Store plans are unavailable right now.');
      return;
    }

    setPlans(result.plans);
  }, [configured, uid]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const handlePurchase = useCallback(async (interval: RevenueCatBillingInterval) => {
    if (!uid || !nativeBillingProvider || !configured || busyAction) return;

    setBusyAction(interval);
    setFeedback('');
    trackEvent(analyticsEvents.checkoutStarted, {
      source: 'revenuecat_native_checkout',
      plan: 'premium',
      billingInterval: interval,
    });

    const result = await nativeBillingProvider.purchasePackage({ interval, appUserId: uid });
    setBusyAction('');

    if (!result.ok) {
      if (!result.cancelled) {
        await triggerNativeHaptic('error');
      }
      setFeedback(result.message || (result.cancelled ? 'Purchase cancelled.' : 'Purchase could not be completed.'));
      return;
    }

    await triggerNativeHaptic('success');
    const refreshed = await refreshBillingSnapshot(uid);
    const backendPremium = refreshed?.plan === 'premium';

    trackEvent(analyticsEvents.purchaseCompleted, {
      source: 'revenuecat_native_checkout',
      plan: 'premium',
      billingInterval: interval,
      entitlementActive: result.entitlementActive,
      backendPremium,
    });

    setFeedback(buildSuccessMessage({
      entitlementActive: result.entitlementActive,
      backendPremium,
    }));
  }, [busyAction, configured, refreshBillingSnapshot, uid]);

  const handleRestore = useCallback(async () => {
    if (!uid || !nativeBillingProvider || !configured || busyAction) return;

    setBusyAction('restore');
    setFeedback('');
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
    setFeedback(buildSuccessMessage({
      entitlementActive: result.entitlementActive,
      backendPremium,
      restored: true,
    }));
  }, [busyAction, configured, refreshBillingSnapshot, uid]);

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader
        title="Premium"
        subtitle="Native purchases use the App Store or Google Play while Premium access remains verified through your shared fitmacros account."
      />

      <NativeMetricGrid items={[
        { label: 'Plan', value: plan === 'premium' ? 'Premium' : 'Free', tone: plan === 'premium' ? 'success' : 'primary' },
        { label: 'Status', value: status },
        { label: 'Verified', value: verified ? 'Yes' : 'No' },
      ]} />

      <Card style={styles.stack}>
        <Text variant="sectionTitle">What Premium unlocks</Text>
        <Text tone="secondary">
          Premium keeps the daily workflow familiar while removing limits and adding deeper planning, automation, scanning, and analysis tools.
        </Text>
        <View style={styles.benefitList} accessibilityRole="list">
          {PREMIUM_BENEFITS.map((benefit) => (
            <View key={benefit.key} style={styles.benefitRow} accessibilityRole="listitem">
              <Text tone="premium">•</Text>
              <View style={styles.benefitCopy}>
                <Text variant="cardTitle">{benefit.title}</Text>
                <Text tone="secondary">{benefit.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.stack}>
        <Text variant="sectionTitle">Store plans</Text>
        <Text tone="secondary">
          Purchases and restores are handled by RevenueCat with your signed-in Firebase UID. fitmacros does not grant durable Premium access directly from this screen; the backend entitlement remains authoritative.
        </Text>

        {plansLoading ? <Text tone="muted">Loading store plans…</Text> : null}
        {plansError ? <Text tone="danger">{plansError}</Text> : null}

        {plans.map((storePlan) => (
          <Card key={storePlan.interval} variant="subtle" style={styles.planCard}>
            <View style={styles.planCopy}>
              <Text variant="cardTitle">{planLabel(storePlan.interval)}</Text>
              <Text variant="sectionTitle">{storePlan.priceString}</Text>
              {storePlan.description ? (
                <Text tone="secondary">{storePlan.description}</Text>
              ) : null}
            </View>
            <Button
              accessibilityLabel={`Subscribe to ${planLabel(storePlan.interval)} Premium`}
              disabled={Boolean(busyAction) || plan === 'premium'}
              onPress={() => void handlePurchase(storePlan.interval)}
              variant="premium"
              fullWidth
            >
              {busyAction === storePlan.interval
                ? 'Processing…'
                : plan === 'premium'
                  ? 'Premium active'
                  : `Choose ${planLabel(storePlan.interval)}`}
            </Button>
          </Card>
        ))}

        {!plansLoading && configured && plans.length === 0 && !plansError ? (
          <Text tone="muted">No purchasable Premium packages are available for this store account.</Text>
        ) : null}

        <View style={styles.actions}>
          <Button
            disabled={!configured || Boolean(busyAction)}
            onPress={() => void handleRestore()}
            variant="secondary"
          >
            {busyAction === 'restore' ? 'Restoring…' : 'Restore purchases'}
          </Button>
          <Button
            disabled={plansLoading || Boolean(busyAction)}
            onPress={() => void loadPlans()}
            variant="plain"
          >
            Refresh plans
          </Button>
        </View>

        {feedback ? <Text tone="secondary">{feedback}</Text> : null}
        <Text variant="caption" tone="muted">Entitlement source: {source}</Text>
        {configuration?.usesTestStore ? (
          <Text variant="caption" tone="muted">This development build is using RevenueCat Test Store.</Text>
        ) : null}
        {nativeBillingPolicy.nativeBillingConfigured === false ? (
          <Text variant="caption" tone="muted">Native store billing configuration is incomplete for this build.</Text>
        ) : null}
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.lg,
    padding: spacingTokens.page,
    paddingBottom: spacingTokens.xxl * 2,
  },
  stack: {
    gap: spacingTokens.md,
  },
  planCard: {
    gap: spacingTokens.md,
  },
  planCopy: {
    gap: spacingTokens.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacingTokens.sm,
  },
  benefitList: {
    gap: spacingTokens.md,
  },
  benefitRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacingTokens.sm,
  },
  benefitCopy: {
    flex: 1,
    gap: spacingTokens.xs,
  },
});
