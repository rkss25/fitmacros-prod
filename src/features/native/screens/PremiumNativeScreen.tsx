import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useBillingStore } from '@/stores/billingStore';
import { useRefreshBillingSnapshotAction } from '@/stores/billingStore.selectors';
import billingService from '@/platform/billing/billingService.native';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { trackEvent } from '@/lib/observability/analytics';
import { featureKeys, getFeatureDefinition } from '@/domain/features';
import { analyticsEvents } from '@/lib/observability/eventCatalog';
import type { RevenueCatBillingInterval, RevenueCatNativePlan } from '@/platform/billing/billingService.contract';
import { GroupedSection, ListRow, MetricStrip } from '@/features/native/components/NativeScreenComponents';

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

export default function PremiumNativeScreen() {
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
    if (!uid || !nativeBillingProvider || !configured || busyAction) return;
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
  }, [busyAction, configured, refreshBillingSnapshot, uid]);

  const handleRestore = useCallback(async () => {
    if (!uid || !nativeBillingProvider || !configured || busyAction) return;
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
  }, [busyAction, configured, refreshBillingSnapshot, uid]);

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <Card variant="emphasis" style={styles.hero}>
        <Text variant="sectionHeading" tone="premium">fitmacros Premium</Text>
        <Text variant="screenHeading">More planning, automation, and analysis when you need it.</Text>
        <Text variant="rowDetail" tone="secondary">Your everyday logging stays familiar. Premium removes limits and unlocks deeper tools.</Text>
      </Card>

      <MetricStrip items={[
        { label: 'Plan', value: plan === 'premium' ? 'Premium' : 'Free', tone: plan === 'premium' ? 'success' : 'primary' },
        { label: 'Status', value: status },
      ]} />

      <GroupedSection title="What Premium unlocks">
        {PREMIUM_BENEFITS.map((benefit, index) => (
          <ListRow
            key={benefit.key}
            title={benefit.title}
            subtitle={benefit.description}
            accessory="none"
            showSeparator={index < PREMIUM_BENEFITS.length - 1}
          />
        ))}
      </GroupedSection>

      <View style={styles.planSection}>
        <Text variant="sectionHeading">Choose a plan</Text>
        <Text variant="rowDetail" tone="secondary">Purchases are handled securely by your device’s app store and stay connected to your fitmacros account.</Text>

        {plansLoading ? <Text tone="muted">Loading plans…</Text> : null}
        {plansError ? <Text tone="danger" accessibilityRole="alert">{plansError}</Text> : null}

        {plans.map((storePlan) => (
          <Card key={storePlan.interval} variant="emphasis" style={styles.planCard}>
            <View style={styles.planCopy}>
              <Text variant="sectionHeading">{planLabel(storePlan.interval)}</Text>
              <Text variant="metricPrimary">{storePlan.priceString}</Text>
              {storePlan.description ? <Text variant="rowDetail" tone="secondary">{storePlan.description}</Text> : null}
            </View>
            <Button
              accessibilityLabel={`Subscribe to ${planLabel(storePlan.interval)} Premium`}
              disabled={Boolean(busyAction) || plan === 'premium'}
              onPress={() => void handlePurchase(storePlan.interval)}
              variant="premium"
              fullWidth
            >
              {busyAction === storePlan.interval ? 'Processing…' : plan === 'premium' ? 'Premium active' : `Choose ${planLabel(storePlan.interval)}`}
            </Button>
          </Card>
        ))}

        {!plansLoading && configured && plans.length === 0 && !plansError ? <Text tone="muted">No purchasable Premium plans are available for this store account.</Text> : null}
      </View>

      <GroupedSection title="Already subscribed?">
        <View style={styles.restoreRow}>
          <View style={styles.restoreCopy}>
            <Text variant="rowTitle">Restore purchases</Text>
            <Text variant="rowDetail" tone="secondary">Reconnect an eligible purchase made with this app-store account.</Text>
          </View>
          <Button disabled={!configured || Boolean(busyAction)} onPress={() => void handleRestore()} variant="secondary">
            {busyAction === 'restore' ? 'Restoring…' : 'Restore'}
          </Button>
        </View>
      </GroupedSection>

      {feedback ? <Text tone="secondary" accessibilityRole="alert">{feedback}</Text> : null}
      {plansError ? <Button disabled={plansLoading || Boolean(busyAction)} onPress={() => void loadPlans()} variant="plain">Try loading plans again</Button> : null}
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.xl,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
    paddingBottom: spacingTokens.xxl * 2,
  },
  hero: { gap: spacingTokens.sm },
  planSection: { gap: spacingTokens.md },
  planCard: { gap: spacingTokens.md },
  planCopy: { gap: spacingTokens.xs },
  restoreRow: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.md, padding: spacingTokens.md },
  restoreCopy: { flex: 1, gap: spacingTokens.xs },
});
