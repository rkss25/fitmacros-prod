import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockConsentPreferences = {
  hasDecision: false,
  acceptAll: vi.fn(),
  rejectNonEssential: vi.fn(),
};

const mockUser = { uid: 'user-1' };
let mockProfile = { onboardingCompleted: true };
const hasLoggedAtLeastNFoodEntries = vi.fn();

vi.mock('../../lib/hooks/useConsentPreferences', () => ({
  default: () => mockConsentPreferences,
}));

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockUser,
}));

vi.mock('../../stores/profileStore.selectors', () => ({
  useProfileRecord: () => mockProfile,
}));

vi.mock('../../lib/firebase/dailyLogRepo', () => ({
  hasLoggedAtLeastNFoodEntries: (...args) => hasLoggedAtLeastNFoodEntries(...args),
}));

const { default: ConsentBanner } = await import('./ConsentBanner');

describe('ConsentBanner', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mockConsentPreferences.hasDecision = false;
    mockProfile = { onboardingCompleted: true };
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('stays hidden before the delayed eligibility check completes', () => {
    hasLoggedAtLeastNFoodEntries.mockResolvedValue(true);

    render(React.createElement(ConsentBanner));

    expect(screen.queryByText('Cookie preferences')).not.toBeInTheDocument();
    expect(hasLoggedAtLeastNFoodEntries).not.toHaveBeenCalled();
  });

  it('checks prior decision first and skips the delayed food-count read when consent already exists', () => {
    mockConsentPreferences.hasDecision = true;
    hasLoggedAtLeastNFoodEntries.mockResolvedValue(true);

    render(React.createElement(ConsentBanner));

    act(() => {
      vi.advanceTimersByTime(30000);
    });

    expect(hasLoggedAtLeastNFoodEntries).not.toHaveBeenCalled();
    expect(screen.queryByText('Cookie preferences')).not.toBeInTheDocument();
  });

  it('shows only after the delayed check confirms onboarding complete and five logged foods', async () => {
    hasLoggedAtLeastNFoodEntries.mockResolvedValue(true);

    render(React.createElement(ConsentBanner));

    await act(async () => {
      vi.advanceTimersByTime(30000);
      await Promise.resolve();
    });

    expect(hasLoggedAtLeastNFoodEntries).toHaveBeenCalledWith('user-1', 5);
    expect(screen.getByText('Cookie preferences')).toBeInTheDocument();
  });

  it('does not show when onboarding is incomplete', async () => {
    mockProfile = { onboardingCompleted: false };
    hasLoggedAtLeastNFoodEntries.mockResolvedValue(true);

    render(React.createElement(ConsentBanner));

    await act(async () => {
      vi.advanceTimersByTime(30000);
      await Promise.resolve();
    });

    expect(hasLoggedAtLeastNFoodEntries).not.toHaveBeenCalled();
    expect(screen.queryByText('Cookie preferences')).not.toBeInTheDocument();
  });
});
