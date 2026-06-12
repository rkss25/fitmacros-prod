import {
  ENTITLEMENT_SOURCES,
  buildBackendSubscription,
  buildClientPreviewSubscription,
  getPlanPresentation,
  getFeatureAccessState,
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
      updatedAt: '2026-03-11T00:00:00.000Z',
    });

    expect(result.plan).toBe('premium');
    expect(result.status).toBe('active');
    expect(result.source).toBe(ENTITLEMENT_SOURCES.BACKEND);
    expect(result.isVerified).toBe(true);
    expect(result.accessMode).toBe('verified');
  });

  it('preserves backend entitlements when supplied explicitly', () => {
    const result = buildBackendSubscription({
      plan: 'premium',
      provider: 'paddle',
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

  it('returns a premium plan presentation for verified premium subscriptions', () => {
    const syncedAt = '2026-06-04T10:00:00.000Z';
    const presentation = getPlanPresentation(
      buildBackendSubscription({ active: true, provider: 'paddle', updatedAt: syncedAt })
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
