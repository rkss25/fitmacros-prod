import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import useStripeSuccessPoller from './useStripeSuccessPoller';

const { trackEventMock } = vi.hoisted(() => ({
  trackEventMock: vi.fn(),
}));

vi.mock('../observability/analytics', () => ({
  trackEvent: (...args) => trackEventMock(...args),
}));

vi.mock('../observability/eventCatalog', () => ({
  analyticsEvents: {
    purchaseCompleted: 'purchase_completed',
  },
}));

function renderStripePoller(overrides = {}) {
  const props = {
    authReady: true,
    search: '?stripe=checkout-success',
    userId: 'user_123',
    refreshBillingSnapshot: vi.fn().mockResolvedValue({ plan: 'premium' }),
    syncBrowserLocation: vi.fn(),
    showFeedbackToast: vi.fn(),
    ...overrides,
  };

  const view = renderHook((nextProps) => useStripeSuccessPoller(nextProps), {
    initialProps: props,
  });

  return { ...view, props };
}

describe('useStripeSuccessPoller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '/premium');
  });

  it('routes checkout cancellation through the shared toast contract and cleans the URL', async () => {
    window.history.replaceState({}, '', '/premium?stripe=checkout-cancelled');
    const { props, result } = renderStripePoller({
      search: '?stripe=checkout-cancelled',
      refreshBillingSnapshot: vi.fn(),
    });

    await waitFor(() => {
      expect(props.showFeedbackToast).toHaveBeenCalledWith(feedbackToastMaster.checkoutCancelled);
    });

    expect(result.current).toBe('cancelled');
    expect(props.refreshBillingSnapshot).not.toHaveBeenCalled();
    expect(props.syncBrowserLocation).toHaveBeenCalledWith('/premium', { replace: true });
  });

  it('shows shared billing toasts, refreshes entitlements, tracks completion, and cleans successful returns', async () => {
    window.history.replaceState({}, '', '/premium?stripe=checkout-success');
    const { props, result } = renderStripePoller();

    await waitFor(() => {
      expect(props.refreshBillingSnapshot).toHaveBeenCalledWith('user_123');
    });

    await waitFor(() => {
      expect(result.current).toBe('success');
    });

    expect(props.showFeedbackToast).toHaveBeenCalledWith(feedbackToastMaster.premiumUpgradeSyncing);
    expect(props.showFeedbackToast).toHaveBeenCalledWith(feedbackToastMaster.premiumUpgradeActivated);
    expect(trackEventMock).toHaveBeenCalledWith('purchase_completed', {
      source: 'stripe_checkout',
      plan: 'premium',
    });
    expect(props.syncBrowserLocation).toHaveBeenCalledWith('/premium', { replace: true });
  });

  it('uses the shared error toast and cleans the return URL when entitlement refresh fails', async () => {
    window.history.replaceState({}, '', '/premium?stripe=checkout-success');
    const { props, result } = renderStripePoller({
      refreshBillingSnapshot: vi.fn().mockRejectedValue(new Error('billing unavailable')),
    });

    await waitFor(() => {
      expect(result.current).toBe('error');
    });

    expect(props.showFeedbackToast).toHaveBeenCalledWith(feedbackToastMaster.premiumUpgradeVerifyFailed);
    expect(props.syncBrowserLocation).toHaveBeenCalledWith('/premium', { replace: true });
    expect(trackEventMock).not.toHaveBeenCalled();
  });
});
