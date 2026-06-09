import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

let mockPlanSummary = {
  isPremium: false,
};

const mockShowFeedbackLoader = vi.fn();
const mockResolveFeedback = vi.fn();
const mockTrackEvent = vi.fn();
const mockCreatePremiumCheckoutSession = vi.fn();
const mockCreatePremiumPortalSession = vi.fn();

vi.mock('../../stores/billingStore.selectors', () => ({
  usePlanSummary: () => mockPlanSummary,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useShowFeedbackLoaderAction: () => mockShowFeedbackLoader,
  useResolveFeedbackAction: () => mockResolveFeedback,
}));

vi.mock('../../lib/firebase/stripeBilling', () => ({
  createPremiumCheckoutSession: (...args) => mockCreatePremiumCheckoutSession(...args),
  createPremiumPortalSession: (...args) => mockCreatePremiumPortalSession(...args),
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
    mockCreatePremiumCheckoutSession.mockResolvedValue({ url: '', error: 'not ready' });
    mockCreatePremiumPortalSession.mockResolvedValue({ url: '', error: 'not ready' });
  });

  it('shows authenticated-page premium copy and the new trial pricing for free users', () => {
    renderScreen();

    expect(screen.getByRole('heading', { name: 'Upgrade when you need more range' })).toBeInTheDocument();
    expect(screen.getByText('Keep the free tracker for daily logging. Premium adds full ranges, deeper planning, automation, and exports.')).toBeInTheDocument();
    expect(screen.getByText('14-day free trial, then monthly billing.')).toBeInTheDocument();
    expect(screen.getByText('14-day free trial, then yearly billing.')).toBeInTheDocument();
    expect(screen.getByText('$3.99')).toBeInTheDocument();
    expect(screen.getByText('$39.99')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start monthly/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start annual/i })).toBeInTheDocument();
  });

  it('starts checkout with the selected billing interval', async () => {
    renderScreen();

    fireEvent.click(screen.getByRole('button', { name: /start annual/i }));

    await waitFor(() => {
      expect(mockCreatePremiumCheckoutSession).toHaveBeenCalledWith({
        billingInterval: 'annual',
      });
      expect(mockResolveFeedback).toHaveBeenCalled();
    });
  });

  it('does not expose sandbox or webhook implementation wording', () => {
    renderScreen();

    const screenText = document.body.textContent || '';

    expect(screenText).not.toMatch(/sandbox/i);
    expect(screenText).not.toMatch(/webhook/i);
    expect(screenText).not.toMatch(/source of truth/i);
    expect(screenText).not.toMatch(/test mode/i);
    expect(screenText).not.toMatch(/sticky/i);
  });

  it('shows manage-subscription copy for premium users', () => {
    mockPlanSummary = {
      isPremium: true,
    };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Your Premium plan is active' })).toBeInTheDocument();
    expect(screen.getByText('You have access to full ranges, automation, planning tools, exports, and an ad-free tracker.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /manage subscription/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /start monthly/i })).not.toBeInTheDocument();
  });
});
