import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

let mockPlanSummary = {
  isPremium: false,
};

const mockShowFeedbackLoader = vi.fn();
const mockResolveFeedback = vi.fn();
const mockTrackEvent = vi.fn();
const mockOpenPremiumCheckout = vi.fn();
const mockCreatePremiumPortalSession = vi.fn();
const mockRefreshBillingSnapshot = vi.fn();
const mockSyncPaddleBillingState = vi.fn();
const mockFetchRevenueCatNativeOfferings = vi.fn();
const mockPurchaseRevenueCatNativePackage = vi.fn();
const mockRestoreRevenueCatNativePurchases = vi.fn();

vi.mock('../../stores/billingStore.selectors', () => ({
  usePlanSummary: () => mockPlanSummary,
  useRefreshBillingSnapshotAction: () => mockRefreshBillingSnapshot,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useShowFeedbackLoaderAction: () => mockShowFeedbackLoader,
  useResolveFeedbackAction: () => mockResolveFeedback,
}));

vi.mock('../../lib/firebase/paddleBilling', () => ({
  ensurePaddleCustomerProfile: vi.fn(async () => ({ customerId: '' })),
  createPremiumCheckoutIntent: vi.fn(async () => ({ opened: false, error: 'not ready' })),
  openPremiumCheckout: (...args) => mockOpenPremiumCheckout(...args),
  createPremiumPortalSession: (...args) => mockCreatePremiumPortalSession(...args),
  syncPaddleBillingState: (...args) => mockSyncPaddleBillingState(...args),
}));

vi.mock('../../lib/firebase/client', () => ({
  auth: { currentUser: { uid: 'user-1' } },
}));

vi.mock('../../lib/billing/revenueCatNativeBilling', () => ({
  fetchRevenueCatNativeOfferings: (...args) => mockFetchRevenueCatNativeOfferings(...args),
  purchaseRevenueCatNativePackage: (...args) => mockPurchaseRevenueCatNativePackage(...args),
  restoreRevenueCatNativePurchases: (...args) => mockRestoreRevenueCatNativePurchases(...args),
}));

vi.mock('../../lib/observability/analytics', () => ({
  trackEvent: (...args) => mockTrackEvent(...args),
}));

import PremiumPlansScreen from './PremiumPlansScreen';

function renderScreen() {
  return render(<PremiumPlansScreen />);
}

afterEach(() => {
  cleanup();
});

describe('PremiumPlansScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPlanSummary = {
      isPremium: false,
      trialUsed: false,
    };
    mockOpenPremiumCheckout.mockResolvedValue({ opened: false, error: 'not ready' });
    mockCreatePremiumPortalSession.mockResolvedValue({ url: '', error: 'not ready' });
    mockRefreshBillingSnapshot.mockResolvedValue({ plan: 'free' });
    mockSyncPaddleBillingState.mockResolvedValue({ error: '' });
    mockFetchRevenueCatNativeOfferings.mockResolvedValue({
      ok: true,
      plans: [
        { key: 'monthly', title: 'Monthly', price: '$4.99', cadence: '/ month', tagline: 'Flexible' },
        { key: 'annual', title: 'Annual', price: '$39.99', cadence: '/ year', tagline: 'Recommended', highlighted: true },
      ],
    });
    mockPurchaseRevenueCatNativePackage.mockResolvedValue({
      ok: true,
      entitlementSummary: { entitlementActive: true },
    });
    mockRestoreRevenueCatNativePurchases.mockResolvedValue({
      ok: true,
      entitlementSummary: { entitlementActive: true },
    });
    delete window.Capacitor;
  });

  it('shows authenticated-page premium copy and one-trial pricing for free users', () => {
    renderScreen();

    expect(screen.getByRole('heading', { name: 'Go Premium', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Keep the core tracker free. Upgrade when you want deeper history, stronger insights, repeat-meal automation, planning tools, and exports.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pricing', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('New Premium subscribers get one 14-day trial. After that, checkout continues as the paid plan you selected unless you cancel first.')).toBeInTheDocument();
    expect(screen.getByText('$4.99')).toBeInTheDocument();
    expect(screen.getByText('$39.99')).toBeInTheDocument();
    expect(screen.getByText('Flexible')).toBeInTheDocument();
    expect(screen.getByText('Recommended')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start trial monthly/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start trial annual/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Start Premium with your one-time trial', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Try Premium with one 14-day trial, then continue on the paid plan you selected unless you cancel first.')).toBeInTheDocument();
    expect(screen.getByText('Full history and insights ranges for deeper progress review')).toBeInTheDocument();
    expect(screen.getByText('Advanced charts and pattern analysis for smarter decisions')).toBeInTheDocument();
    expect(screen.getByText('One week of history, insights, and adherence tracking')).toBeInTheDocument();
    expect(document.body.textContent || '').not.toContain('1W');
    expect(screen.queryByRole('button', { name: /use monthly instead/i })).not.toBeInTheDocument();
  });

  it('starts checkout with the selected billing interval', async () => {
    renderScreen();

    fireEvent.click(screen.getByRole('button', { name: /start trial annual/i }));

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

    fireEvent.click(screen.getByRole('button', { name: /start trial monthly/i }));

    await waitFor(() => {
      expect(mockResolveFeedback).toHaveBeenCalledWith({
        variant: 'error',
        message: 'Checkout is temporarily unavailable.',
      });
    });
  });



  it('shows native RevenueCat checkout copy and blocks Paddle checkout in Capacitor native runtime', async () => {
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios' };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Go Premium', level: 1 })).toBeInTheDocument();
    expect(screen.getAllByText('Premium purchases in the iOS and Android apps use native app-store billing. Web and PWA checkout stays on Paddle.').length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /continue monthly/i })).not.toBeDisabled();
    });

    fireEvent.click(screen.getByRole('button', { name: /continue monthly/i }));

    await waitFor(() => {
      expect(mockPurchaseRevenueCatNativePackage).toHaveBeenCalledWith(expect.objectContaining({
        interval: 'monthly',
        appUserId: 'user-1',
      }));
    });

    expect(mockOpenPremiumCheckout).not.toHaveBeenCalled();
    expect(mockCreatePremiumPortalSession).not.toHaveBeenCalled();
  });

  it('shows native restore copy and blocks Paddle portal for premium users in Capacitor native runtime', async () => {
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios' };
    mockPlanSummary = {
      isPremium: true,
      status: 'active',
      accessStatus: 'active',
      currentPeriodEnd: new Date(Date.now() + 86400000),
      lastSyncedAt: new Date(),
    };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Your Premium plan is active', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Premium access is synced to this account.')).toBeInTheDocument();

    const restoreButtons = await screen.findAllByRole('button', { name: /restore purchases/i });
    expect(restoreButtons.length).toBeGreaterThan(0);

    fireEvent.click(restoreButtons[0]);

    await waitFor(() => {
      expect(mockRestoreRevenueCatNativePurchases).toHaveBeenCalledWith(expect.objectContaining({
        appUserId: 'user-1',
      }));
    });

    expect(mockOpenPremiumCheckout).not.toHaveBeenCalled();
    expect(mockCreatePremiumPortalSession).not.toHaveBeenCalled();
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



  it('shows role-based Admin access without starting Paddle checkout in Actual mode', () => {
    mockPlanSummary = {
      isPremium: true,
      isAdminAccess: true,
      accessTier: 'admin',
      billingPlan: 'free',
      trialUsed: false,
    };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Admin access active', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Your server-issued Admin role includes full fitmacros access for verification and operations. This is role-based access, not a Paddle subscription.')).toBeInTheDocument();
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0);
    expect(screen.getByText('Full access is granted by Admin role.')).toBeInTheDocument();
    expect(screen.getByText('Pricing remains visible for reference and QA. Admin access does not create, change, or require a Paddle subscription.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Admin access is already active', level: 2 })).toBeInTheDocument();
    const adminButtons = screen.getAllByRole('button', { name: /^admin( monthly| annual)?$/i });
    expect(adminButtons).toHaveLength(3);
    expect(adminButtons.every((button) => button.disabled)).toBe(true);
  });

  it('shows manage-subscription copy for premium users', () => {
    mockPlanSummary = {
      isPremium: true,
      status: 'active',
      accessStatus: 'active',
      currentPeriodEnd: new Date(Date.now() + 86400000),
      lastSyncedAt: new Date(),
    };

    renderScreen();

    expect(screen.getByRole('heading', { name: 'Your Premium plan is active', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('You have full ranges, automation, planning tools, exports, and an ad-free tracker.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /manage subscription/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /start trial monthly/i })).not.toBeInTheDocument();
  });

  it('shows paid-only checkout copy after the one-time trial has been used', () => {
    mockPlanSummary = {
      isPremium: false,
      trialUsed: true,
    };

    renderScreen();

    expect(screen.getByText('Trial already used')).toBeInTheDocument();
    expect(screen.getByText('Your one-time trial has already been used. You can still subscribe anytime without starting another free trial.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /subscribe monthly/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /subscribe annual/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Subscribe to Premium', level: 2 })).toBeInTheDocument();
  });

});
