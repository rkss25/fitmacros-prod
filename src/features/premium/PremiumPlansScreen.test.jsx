import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

let mockPlanSummary = {
  isPremium: false,
};

const mockShowFeedbackLoader = vi.fn();
const mockResolveFeedback = vi.fn();
const mockTrackEvent = vi.fn();
const mockOpenPremiumCheckout = vi.fn();
const mockCreatePremiumPortalSession = vi.fn();
const mockRefreshBillingSnapshot = vi.fn();

vi.mock('../../stores/billingStore.selectors', () => ({
  usePlanSummary: () => mockPlanSummary,
  useRefreshBillingSnapshotAction: () => mockRefreshBillingSnapshot,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useShowFeedbackLoaderAction: () => mockShowFeedbackLoader,
  useResolveFeedbackAction: () => mockResolveFeedback,
}));

vi.mock('../../lib/firebase/paddleBilling', () => ({
  openPremiumCheckout: (...args) => mockOpenPremiumCheckout(...args),
  createPremiumPortalSession: (...args) => mockCreatePremiumPortalSession(...args),
}));

vi.mock('../../lib/firebase/client', () => ({
  auth: { currentUser: { uid: 'user-1' } },
}));

vi.mock('../../lib/observability/analytics', () => ({
  trackEvent: (...args) => mockTrackEvent(...args),
}));

import PremiumPlansScreen from './PremiumPlansScreen';

function renderScreen() {
  return render(<PremiumPlansScreen />);
}

describe('PremiumPlansScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPlanSummary = {
      isPremium: false,
    };
    mockOpenPremiumCheckout.mockResolvedValue({ opened: false, error: 'not ready' });
    mockCreatePremiumPortalSession.mockResolvedValue({ url: '', error: 'not ready' });
    mockRefreshBillingSnapshot.mockResolvedValue({ plan: 'free' });
  });

  it('shows authenticated-page premium copy and the updated trial pricing for free users', () => {
    renderScreen();

    expect(screen.getByRole('heading', { name: 'Go Premium', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Keep the core tracker free. Upgrade when you want deeper history, stronger insights, repeat-meal automation, planning tools, and exports.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pricing', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Both plans include a 14-day free trial. Choose monthly or annual before checkout. Billing starts after the trial, and you can cancel anytime.')).toBeInTheDocument();
    expect(screen.getByText('$3.99')).toBeInTheDocument();
    expect(screen.getByText('$29.99')).toBeInTheDocument();
    expect(screen.getByText('Flexible')).toBeInTheDocument();
    expect(screen.getByText('Recommended')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /checkout monthly/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /checkout annual/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Start your 14-day free trial', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Try Premium free for 14 days, then $3.99/month. Cancel anytime.')).toBeInTheDocument();
    expect(screen.getByText('Full history and insights ranges for deeper progress review')).toBeInTheDocument();
    expect(screen.getByText('Advanced charts and pattern analysis for smarter decisions')).toBeInTheDocument();
    expect(screen.getByText('One week of history, insights, and adherence tracking')).toBeInTheDocument();
    expect(document.body.textContent || '').not.toContain('1W');
    expect(screen.queryByRole('button', { name: /use monthly instead/i })).not.toBeInTheDocument();
  });

  it('starts checkout with the selected billing interval', async () => {
    renderScreen();

    fireEvent.click(screen.getByRole('button', { name: /checkout annual/i }));

    await waitFor(() => {
      expect(mockOpenPremiumCheckout).toHaveBeenCalledWith(expect.objectContaining({
        billingInterval: 'annual',
      }));
      expect(mockResolveFeedback).toHaveBeenCalled();
    });
  });

  it('surfaces sanitized checkout errors through the shared feedback contract', async () => {
    mockOpenPremiumCheckout.mockResolvedValue({
      opened: false,
      error: 'Checkout is temporarily unavailable.',
    });

    renderScreen();

    fireEvent.click(screen.getByRole('button', { name: /checkout monthly/i }));

    await waitFor(() => {
      expect(mockResolveFeedback).toHaveBeenCalledWith({
        variant: 'error',
        message: 'Checkout is temporarily unavailable.',
      });
    });
  });

  it('does not expose sandbox, webhook, sticky, or all-caps implementation wording', () => {
    renderScreen();

    const screenText = document.body.textContent || '';

    expect(screenText).not.toMatch(/sandbox/i);
    expect(screenText).not.toMatch(/webhook/i);
    expect(screenText).not.toMatch(/source of truth/i);
    expect(screenText).not.toMatch(/test mode/i);
    expect(screenText).not.toMatch(/sticky/i);
    expect(screenText).not.toContain('PREMIUM');
  });

  it('shows manage-subscription copy for premium users', () => {
    mockPlanSummary = {
      isPremium: true,
    };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Your Premium plan is active', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('You have full ranges, automation, planning tools, exports, and an ad-free tracker.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /manage subscription/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /checkout monthly/i })).not.toBeInTheDocument();
  });
});
