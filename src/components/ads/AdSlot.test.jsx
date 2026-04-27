import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockUseFeatureAllowed = vi.fn(() => false);
const mockUseConsentPreferences = vi.fn(() => ({
  hasDecision: false,
  consent: { marketing: false },
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAllowed: (...args) => mockUseFeatureAllowed(...args),
}));

vi.mock('../../lib/hooks/useConsentPreferences', () => ({
  default: () => mockUseConsentPreferences(),
}));

vi.mock('../../lib/config/adsConfig', () => ({
  adsConfig: { adsense: { publisherId: '', fallbackToPlaceholderWhenUnconfigured: true } },
  getAdPlacementConfig: () => ({
    title: 'Sponsored space',
    description: 'Reserved space',
    compact: false,
    minHeight: 132,
    maxHeight: null,
    adsenseSlotId: '',
  }),
  getResolvedWebAdProvider: () => 'adsense',
  isAdSenseConfiguredForPlacement: () => false,
  shouldRenderAdPlacementForViewer: () => true,
}));

vi.mock('../../lib/ads/adsense', () => ({
  ensureAdSenseScriptLoaded: vi.fn(async () => false),
  getAdSenseSlotStatus: vi.fn(() => ''),
  shouldFallbackFromAdSenseSlotStatus: vi.fn(() => false),
}));

const { default: AdSlot } = await import('./AdSlot');

describe('AdSlot', () => {
  it('does not render before consent exists', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: false,
      consent: { marketing: false },
    });

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    expect(container.firstChild).toBeNull();
  });

  it('does not render when marketing consent is rejected', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: true,
      consent: { marketing: false },
    });

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    expect(container.firstChild).toBeNull();
  });

  it('renders when marketing consent is granted', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: true,
      consent: { marketing: true },
    });

    render(<AdSlot placementKey="dashboard-inline" />);
    expect(screen.getByText('Sponsored')).toBeInTheDocument();
  });
});
