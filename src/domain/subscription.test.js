import {
  ENTITLEMENT_SOURCES,
  buildBackendSubscription,
  buildClientPreviewSubscription,
  getPlanPresentation,
  getFeatureAccessState,
  isBackendPremiumEntitlementCurrentlyActive,
  normalizeSubscription,
} from './subscription';
import { featureKeys } from './features';

describe('subscription domain', () => {
  it('normalizes to a free default subscription', () => {
    const result = normalizeSubscription();

    expect(result.plan).toBe('free');
    expect(result.status).toBe('free');
    expect(result.source).toBe(ENTITLEMENT_SOURCES.DEFAULT);
    expect(result.isVerified).toBe(false);
  });


  it('keeps history adjustment available on the free plan', () => {
    const result = normalizeSubscription();
    const access = getFeatureAccessState(result, featureKeys.historyAdjustment);

    expect(access.allowed).toBe(true);
    expect(access.requiredPlan).toBe('free');
  });

  it('builds a verified backend subscription from an active entitlement', () => {
    const result = buildBackendSubscription({
      active: true,
      provider: 'paddle',
      currentPeriodEnd: '2999-01-01T00:00:00.000Z',
      updatedAt: '2026-03-11T00:00:00.000Z',
    });

    expect(result.plan).toBe('premium');
    expect(result.status).toBe('active');
    expect(result.source).toBe(ENTITLEMENT_SOURCES.BACKEND);
    expect(result.isVerified).toBe(true);
    expect(result.accessMode).toBe('verified');
  });

  it('builds a verified backend subscription from an active RevenueCat entitlement', () => {
    const result = buildBackendSubscription({
      active: true,
      provider: 'revenuecat',
      currentPeriodEnd: '2999-01-01T00:00:00.000Z',
      revenueCatAppUserId: 'user_123',
      revenueCatEventId: 'event_123',
      updatedAt: '2026-07-13T00:00:00.000Z',
    });

    expect(result.plan).toBe('premium');
    expect(result.status).toBe('active');
    expect(result.source).toBe(ENTITLEMENT_SOURCES.BACKEND);
    expect(result.isVerified).toBe(true);
    expect(result.revenueCatAppUserId).toBe('user_123');
    expect(result.revenueCatEventId).toBe('event_123');
  });

  it('preserves backend entitlements when supplied explicitly', () => {
    const result = buildBackendSubscription({
      plan: 'premium',
      provider: 'paddle',
      currentPeriodEnd: '2999-01-01T00:00:00.000Z',
      entitlements: {
        advancedInsights: true,
        unlimitedHistory: true,
        unlimitedTemplates: true,
        exports: true,
        aiCoaching: true,
        adFree: true,
      },
    });

    expect(result.plan).toBe('premium');
    expect(result.entitlements.advancedInsights).toBe(true);
    expect(result.entitlements.adFree).toBe(true);
  });


  it('ignores stale non-Paddle backend premium entitlements', () => {
    const result = buildBackendSubscription({
      active: true,
      plan: 'premium',
      provider: 'legacy_provider',
    });

    expect(result.plan).toBe('free');
    expect(result.status).toBe('free');
    expect(result.isVerified).toBe(true);
  });

  it('ignores legacy backend entitlements that have no Paddle provider marker', () => {
    const result = buildBackendSubscription({
      active: true,
      plan: 'premium',
    });

    expect(result.plan).toBe('free');
    expect(result.status).toBe('free');
  });

  it('builds an unverified client preview subscription', () => {
    const result = buildClientPreviewSubscription({
      plan: 'premium',
    });

    expect(result.plan).toBe('premium');
    expect(result.source).toBe(ENTITLEMENT_SOURCES.CLIENT_PREVIEW);
    expect(result.isVerified).toBe(false);
    expect(result.accessMode).toBe('client_preview');
  });

  it('keeps verified premium active until the exact current period end', () => {
    const result = buildBackendSubscription({
      active: true,
      plan: 'premium',
      status: 'active',
      provider: 'paddle',
      currentPeriodEnd: '2999-01-01T00:00:00.000Z',
    });

    expect(result.plan).toBe('premium');
    expect(getFeatureAccessState(result, featureKeys.simulator).allowed).toBe(true);
  });

  it('downgrades stale backend premium entitlements after the current period ends', () => {
    const result = buildBackendSubscription({
      active: true,
      plan: 'premium',
      status: 'active',
      provider: 'paddle',
      currentPeriodEnd: '2020-01-01T00:00:00.000Z',
    });

    expect(result.plan).toBe('free');
    expect(getFeatureAccessState(result, featureKeys.simulator).allowed).toBe(false);
  });

  it('applies past-due grace before locking premium access', () => {
    const nowMs = Date.parse('2026-01-10T00:00:00.000Z');

    expect(isBackendPremiumEntitlementCurrentlyActive({
      active: true,
      plan: 'premium',
      status: 'past_due',
      provider: 'paddle',
      currentPeriodEnd: '2026-01-01T00:00:00.000Z',
      pastDueGraceDays: 14,
    }, { nowMs })).toBe(true);

    expect(isBackendPremiumEntitlementCurrentlyActive({
      active: true,
      plan: 'premium',
      status: 'past_due',
      provider: 'paddle',
      currentPeriodEnd: '2025-12-20T00:00:00.000Z',
      pastDueGraceDays: 14,
    }, { nowMs })).toBe(false);
  });

  it('handles Firestore-style timestamps when checking entitlement expiry', () => {
    const nowMs = Date.parse('2026-01-10T00:00:00.000Z');

    expect(isBackendPremiumEntitlementCurrentlyActive({
      active: true,
      plan: 'premium',
      status: 'active',
      provider: 'paddle',
      currentPeriodEnd: { seconds: Date.parse('2026-01-11T00:00:00.000Z') / 1000 },
    }, { nowMs })).toBe(true);
  });

  it('returns a premium plan presentation for verified premium subscriptions', () => {
    const syncedAt = '2026-06-04T10:00:00.000Z';
    const presentation = getPlanPresentation(
      buildBackendSubscription({
        active: true,
        provider: 'paddle',
        currentPeriodEnd: '2999-01-01T00:00:00.000Z',
        updatedAt: syncedAt,
      })
    );

    expect(presentation.isPremium).toBe(true);
    expect(presentation.label).toBe('Premium active');
    expect(presentation.isVerified).toBe(true);
    expect(presentation.lastSyncedAt).toBe(syncedAt);
  });

  it('separates premium presentation labels for trial and billing attention states', () => {
    expect(
      getPlanPresentation({ plan: 'premium', status: 'trialing' }).label
    ).toBe('Premium trial active');
    expect(
      getPlanPresentation({ plan: 'premium', status: 'past_due' }).label
    ).toBe('Premium billing needs attention');
    expect(
      getPlanPresentation({ plan: 'premium', status: 'canceled' }).label
    ).toBe('Premium ending soon');
  });
});
