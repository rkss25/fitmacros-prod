import React, { useState } from 'react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mockTrackGateView = vi.fn();
const mockTrackUpgradeClick = vi.fn();
const mockNavigateToTab = vi.fn();

vi.mock('../../stores/billingStore.selectors', () => ({
  useTrackPremiumGateViewAction: () => mockTrackGateView,
  useTrackPremiumUpgradeClickAction: () => mockTrackUpgradeClick,
  usePlanSummary: () => ({ isPremium: false, trialUsed: false }),
}));

vi.mock('../../navigation/protected/ProtectedNavigationContext', () => ({
  useProtectedNavigation: () => ({ navigateToTab: mockNavigateToTab }),
}));

import PremiumPromptProvider from './PremiumPromptProvider';
import usePremiumPrompt from './usePremiumPrompt';

function PromptLauncher({ onCloseSource }) {
  const { openPremiumPrompt } = usePremiumPrompt('more');

  return (
    <button
      type="button"
      onClick={() => {
        onCloseSource?.();
        openPremiumPrompt('simulator');
      }}
    >
      Open simulator prompt
    </button>
  );
}

function PromptHarness() {
  const [launcherOpen, setLauncherOpen] = useState(true);

  return (
    <PremiumPromptProvider>
      {launcherOpen ? <PromptLauncher onCloseSource={() => setLauncherOpen(false)} /> : null}
    </PremiumPromptProvider>
  );
}

describe('usePremiumPrompt', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('keeps the premium prompt mounted when the source overlay unmounts', () => {
    render(<PromptHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Open simulator prompt' }));

    expect(screen.queryByRole('button', { name: 'Open simulator prompt' })).not.toBeInTheDocument();
    expect(screen.getByText('Unlock Simulator with Premium')).toBeInTheDocument();
    expect(screen.getByText('Unlock Premium to plan target changes with Simulator, use full ranges, exports, and an ad-free workspace.')).toBeInTheDocument();
    expect(mockTrackGateView).toHaveBeenCalledWith('simulator', 'more');
  });

  it('tracks upgrade clicks and navigates to the premium tab', () => {
    render(<PromptHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Open simulator prompt' }));
    fireEvent.click(screen.getByRole('button', { name: 'View Premium' }));

    expect(mockTrackUpgradeClick).toHaveBeenCalledWith('simulator', 'more');
    expect(mockNavigateToTab).toHaveBeenCalledWith('premium');
  });
});
