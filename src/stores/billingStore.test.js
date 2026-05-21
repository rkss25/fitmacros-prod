import { beforeEach, describe, expect, it, vi } from 'vitest';

const trackEvent = vi.fn();
const reportError = vi.fn();
const getPremiumEntitlement = vi.fn();
const observePremiumEntitlement = vi.fn();
const getUserFacingNetworkMessage = vi.fn(
  (_error, fallback) => fallback || 'Unable to verify premium access right now.'
);

vi.mock('../lib/firebase/billingRepo', () => ({
  getPremiumEntitlement,
  observePremiumEntitlement,
}));

vi.mock('../lib/network/networkErrors', () => ({
  getUserFacingNetworkMessage,
}));

vi.mock('../lib/observability/analytics', () => ({
  trackEvent,
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError,
}));

vi.mock('../lib/observability/eventCatalog', () => ({
  analyticsEvents: {
    premiumStateChanged: 'premium_state_changed',
    premiumGateViewed: 'premium_gate_viewed',
    premiumUpgradeClicked: 'premium_upgrade_clicked',
  },
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, patch) => set(patch),
}));

describe('billingStore', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('switches between free and preview premium subscription states', async () => {
    const { useBillingStore } = await import('./billingStore');

    const preview = useBillingStore.getState().setPreviewSubscription({
      plan: 'premium',
      status: 'active',
      entitlements: { unlimitedHistory: true },
    });

    expect(preview.plan).toBe('premium');
    expect(preview.source).toBe('client_preview');
    expect(preview.isVerified).toBe(false);
    expect(useBillingStore.getState().plan).toBe('premium');
    expect(useBillingStore.getState().billingLoading).toBe(false);

    useBillingStore.getState().stopBillingListener();

    expect(useBillingStore.getState().plan).toBe('free');
    expect(useBillingStore.getState().billingUnsubscribe).toBeNull();
    expect(trackEvent).toHaveBeenCalled();
  });

  it('refreshes the billing snapshot into a verified backend premium state', async () => {
    const syncedAt = '2026-03-28T10:00:00.000Z';
    getPremiumEntitlement.mockResolvedValue({
      active: true,
      plan: 'premium',
      status: 'active',
      entitlements: { unlimitedHistory: true, advancedInsights: true },
      updatedAt: syncedAt,
    });

    const { useBillingStore } = await import('./billingStore');
    const result = await useBillingStore
      .getState()
      .refreshBillingSnapshot('user_123');

    expect(getPremiumEntitlement).toHaveBeenCalledWith('user_123');
    expect(result.plan).toBe('premium');
    expect(result.source).toBe('backend');
    expect(result.isVerified).toBe(true);
    expect(useBillingStore.getState().billingError).toBe('');
    expect(useBillingStore.getState().lastSyncedAt).toBe(syncedAt);
  });

  it('keeps the last known subscription and surfaces a billing status notice when the listener disconnects', async () => {
    let onError;
    const unsubscribe = vi.fn();
    observePremiumEntitlement.mockImplementation((_uid, _onNext, callback) => {
      onError = callback;
      return unsubscribe;
    });

    const { useBillingStore } = await import('./billingStore');

    useBillingStore.getState().setSubscription({
      plan: 'premium',
      status: 'active',
      entitlements: { unlimitedHistory: true },
      source: 'backend',
      isVerified: true,
    });

    useBillingStore.getState().startBillingListener('user_123');

    expect(useBillingStore.getState().billingLoading).toBe(true);
    expect(useBillingStore.getState().billingReady).toBe(false);

    onError(new Error('network down'));

    expect(reportError).toHaveBeenCalled();
    expect(useBillingStore.getState().plan).toBe('premium');
    expect(useBillingStore.getState().billingLoading).toBe(false);
    expect(useBillingStore.getState().billingReady).toBe(true);
    expect(useBillingStore.getState().billingError).toBe(
      'Your subscription status could not be verified right now. Please check your connection.'
    );
    expect(useBillingStore.getState().billingStatusNotice).toBe(
      'Your subscription status could not be verified right now. Please check your connection.'
    );
    expect(useBillingStore.getState().billingConnectionState).toBe('degraded');
  });
});
