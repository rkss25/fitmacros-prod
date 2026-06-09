import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

let mockPlanSummary = {
  isPremium: false,
};

const mockShowFeedbackLoader = vi.fn();
const mockResolveFeedback = vi.fn();
const mockTrackEvent = vi.fn();

vi.mock('../../stores/billingStore.selectors', () => ({
  usePlanSummary: () => mockPlanSummary,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useShowFeedbackLoaderAction: () => mockShowFeedbackLoader,
  useResolveFeedbackAction: () => mockResolveFeedback,
}));

vi.mock('../../lib/firebase/stripeBilling', () => ({
  createPremiumCheckoutSession: vi.fn(),
  createPremiumPortalSession: vi.fn(),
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
  });

  it('shows calm customer-facing premium copy for free users', () => {
    renderScreen();

    expect(screen.getByRole('heading', { name: 'Unlock more when you need it' })).toBeInTheDocument();
    expect(screen.getByText('Keep free tracking as long as you want. Premium adds deeper ranges, automation, planning, and exports.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue to checkout/i })).toBeInTheDocument();
    expect(screen.getByText('Checkout opens outside fitmacros so you can review everything before subscribing.')).toBeInTheDocument();
  });

  it('does not expose sandbox or webhook implementation wording', () => {
    renderScreen();

    const screenText = document.body.textContent || '';

    expect(screenText).not.toMatch(/sandbox/i);
    expect(screenText).not.toMatch(/webhook/i);
    expect(screenText).not.toMatch(/source of truth/i);
    expect(screenText).not.toMatch(/test mode/i);
  });

  it('shows manage-subscription copy for premium users', () => {
    mockPlanSummary = {
      isPremium: true,
    };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Your Premium plan is active' })).toBeInTheDocument();
    expect(screen.getByText('You have access to automation, full ranges, advanced insights, exports, and a cleaner tracking experience.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /manage subscription/i })).toBeInTheDocument();
  });
});
