import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

let mockPlanSummary = {
  isPremium: true,
  status: 'active',
  accessStatus: 'active',
  currentPeriodEnd: new Date(Date.now() + 86400000),
  lastSyncedAt: new Date(),
};
let mockBillingLoading = false;

const mockSetActiveTab = vi.fn();
const mockShowFeedbackLoader = vi.fn();
const mockResolveFeedback = vi.fn();
const mockCreatePremiumPortalSession = vi.fn();
const mockTrackEvent = vi.fn();

vi.mock('../../../stores/billingStore.selectors', () => ({
  useBillingLoading: () => mockBillingLoading,
  usePlanSummary: () => mockPlanSummary,
}));

vi.mock('../../../stores/uiStore.selectors', () => ({
  useResolveFeedbackAction: () => mockResolveFeedback,
  useSetActiveTabAction: () => mockSetActiveTab,
  useShowFeedbackLoaderAction: () => mockShowFeedbackLoader,
}));

vi.mock('../../../lib/firebase/paddleBilling', () => ({
  ensurePaddleCustomerProfile: vi.fn(() => Promise.resolve(null)),
  createPremiumCheckoutIntent: vi.fn(() => Promise.resolve(null)),
  openPremiumCheckout: vi.fn(() => Promise.resolve(null)),
  syncPaddleBillingState: vi.fn(() => Promise.resolve(null)),
  createPremiumPortalSession: (...args) => mockCreatePremiumPortalSession(...args),
}));

vi.mock('../../../lib/observability/analytics', () => ({
  trackEvent: (...args) => mockTrackEvent(...args),
}));

import ProfileSubscriptionSection from './ProfileSubscriptionSection';

function renderExpandedSection() {
  render(<ProfileSubscriptionSection />);
  fireEvent.click(screen.getByRole('button', { name: /expand subscription/i }));
}

afterEach(() => {
  cleanup();
});

describe('ProfileSubscriptionSection native billing guardrails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockBillingLoading = false;
    mockPlanSummary = {
      isPremium: true,
      status: 'active',
      accessStatus: 'active',
      currentPeriodEnd: new Date(Date.now() + 86400000),
      lastSyncedAt: new Date(),
    };
    mockCreatePremiumPortalSession.mockResolvedValue({ url: 'https://example.com/portal', error: '' });
    delete window.Capacitor;
  });

  it('keeps the Paddle portal action available for browser/PWA premium users', async () => {
    const openedWindow = {
      opener: {},
      location: { href: '' },
      close: vi.fn(),
    };
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(openedWindow);

    renderExpandedSection();

    fireEvent.click(screen.getByRole('button', { name: /open subscription settings/i }));

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith('about:blank', '_blank');
      expect(mockCreatePremiumPortalSession).toHaveBeenCalledTimes(1);
      expect(openedWindow.location.href).toBe('https://example.com/portal');
      expect(mockTrackEvent).toHaveBeenCalledWith('billing_portal_opened', {
        source: 'profile_subscription',
        destination: 'paddle_customer_portal',
      });
    });

    openSpy.mockRestore();
  });

  it('blocks the Paddle portal action inside Capacitor native runtime', async () => {
    window.Capacitor = { isNativePlatform: () => true };
    const openSpy = vi.spyOn(window, 'open');

    renderExpandedSection();

    expect(screen.getByText('Synced account access')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /restore purchases/i }));

    await waitFor(() => {
      expect(mockResolveFeedback).toHaveBeenCalledWith({
        variant: 'info',
        message: 'Native checkout is not ready yet. Use web checkout while native billing is being configured.',
      });
    });

    expect(openSpy).not.toHaveBeenCalled();
    expect(mockCreatePremiumPortalSession).not.toHaveBeenCalled();
    expect(mockTrackEvent).not.toHaveBeenCalled();

    openSpy.mockRestore();
  });
});
