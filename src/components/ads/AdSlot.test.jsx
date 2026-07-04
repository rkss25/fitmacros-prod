import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, within } from '@testing-library/react';

const mockUsePremiumGateState = vi.fn(() => ({
  allowed: false,
  pending: false,
  ready: true,
  loading: false,
}));
const mockUseConsentPreferences = vi.fn(() => ({
  hasDecision: false,
  consent: { marketing: false },
}));
const mockUseAdsQaState = vi.fn(() => ({
  forcePlaceholder: false,
  bypassConsent: false,
  bypassPremiumGate: false,
}));
const mockShouldRenderAdPlacementForViewer = vi.fn(() => true);

vi.mock('../../stores/billingStore.selectors', () => ({
  usePremiumGateState: (...args) => mockUsePremiumGateState(...args),
}));

vi.mock('../../lib/hooks/useConsentPreferences', () => ({
  default: () => mockUseConsentPreferences(),
}));

const mockShouldUseDefaultAdsPlaceholderPreview = vi.fn(() => false);

vi.mock('../../lib/ads/adsQaRuntime', () => ({
  shouldUseDefaultAdsPlaceholderPreview: () => mockShouldUseDefaultAdsPlaceholderPreview(),
  useAdsQaState: () => mockUseAdsQaState(),
}));

vi.mock('../../lib/config/adsConfig', () => ({
  adsConfig: { adsense: { publisherId: '', fallbackToPlaceholderWhenUnconfigured: true } },
  getAdPlacementConfig: () => ({
    screen: 'Today',
    title: 'Sponsored space',
    description: 'Reserved space',
    compact: true,
    minHeight: 84,
    maxHeight: 84,
    adsenseSlotId: '',
    ignorePremiumGate: false,
  }),
  getResolvedWebAdProvider: () => 'adsense',
  isAdSenseConfiguredForPlacement: () => false,
  shouldRenderAdPlacementForViewer: (...args) => mockShouldRenderAdPlacementForViewer(...args),
}));

vi.mock('../../lib/ads/adsense', () => ({
  ensureAdSenseScriptLoaded: vi.fn(async () => false),
  getAdSenseSlotStatus: vi.fn(() => ''),
  shouldFallbackFromAdSenseSlotStatus: vi.fn(() => false),
}));

const adSlotCss = readFileSync(resolve(process.cwd(), 'src/components/ads/AdSlot.module.css'), 'utf8');

const { default: AdSlot } = await import('./AdSlot');

describe('AdSlot', () => {
  afterEach(() => {
    cleanup();
  });

  it('uses the shared main card background for the ad surface', () => {
    expect(adSlotCss).toContain('background: var(--ad-slot-background, var(--main-background));');
    expect(adSlotCss).toContain('border: none;');
    expect(adSlotCss).toContain('box-shadow: var(--ad-slot-shadow, var(--shadow-sm));');
  });

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    mockUsePremiumGateState.mockReturnValue({
      allowed: false,
      pending: false,
      ready: true,
      loading: false,
    });
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: false,
      consent: { marketing: false },
    });
    mockShouldRenderAdPlacementForViewer.mockReturnValue(true);
    mockShouldUseDefaultAdsPlaceholderPreview.mockReturnValue(false);
    mockUseAdsQaState.mockReturnValue({
      forcePlaceholder: false,
      bypassConsent: false,
      bypassPremiumGate: false,
      disableDefaultPreview: false,
    });
  });

  it('does not render before consent exists', () => {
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

  it('does not render while billing ad-free access is restoring', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: true,
      consent: { marketing: true },
    });
    mockUsePremiumGateState.mockReturnValue({
      allowed: false,
      pending: true,
      ready: false,
      loading: true,
    });

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    expect(container.firstChild).toBeNull();
  });

  it('does not render for ad-free Premium users', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: true,
      consent: { marketing: true },
    });
    mockUsePremiumGateState.mockReturnValue({
      allowed: true,
      pending: false,
      ready: true,
      loading: false,
    });
    mockShouldRenderAdPlacementForViewer.mockReturnValue(false);

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    expect(container.firstChild).toBeNull();
    expect(mockShouldRenderAdPlacementForViewer).toHaveBeenCalledWith(
      'dashboard-inline',
      { hasAdFreeAccess: true }
    );
  });





  it('shows a layout-safe QA placeholder when default QA preview is enabled', () => {
    mockShouldUseDefaultAdsPlaceholderPreview.mockReturnValue(true);

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    const adSlotView = within(container);

    const adSlot = adSlotView.getByLabelText('Sponsored for Today');
    expect(adSlot).toHaveAttribute('data-ad-qa-preview', 'true');
    expect(adSlotView.getByText('Sponsored space')).toBeInTheDocument();
  });

  it('can preview a layout-contained placeholder through QA controls without consent', () => {
    mockUseAdsQaState.mockReturnValue({
      forcePlaceholder: true,
      bypassConsent: true,
      bypassPremiumGate: true,
    });

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    const adSlotView = within(container);

    const adSlot = adSlotView.getByLabelText('Sponsored for Today');
    expect(adSlot).toHaveAttribute('data-ad-qa-preview', 'true');
    expect(adSlotView.getByText('Sponsored space')).toBeInTheDocument();
  });

  it('can bypass a Premium ad-free state only in QA preview mode', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: true,
      consent: { marketing: true },
    });
    mockUsePremiumGateState.mockReturnValue({
      allowed: true,
      pending: false,
      ready: true,
      loading: false,
    });
    mockShouldRenderAdPlacementForViewer.mockReturnValue(false);
    mockUseAdsQaState.mockReturnValue({
      forcePlaceholder: true,
      bypassConsent: true,
      bypassPremiumGate: true,
    });

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    const adSlotView = within(container);

    expect(adSlotView.getByLabelText('Sponsored for Today')).toBeInTheDocument();
    expect(mockShouldRenderAdPlacementForViewer).not.toHaveBeenCalled();
  });

  it('renders a layout-contained placeholder when marketing consent is granted for a free user', () => {
    mockUseConsentPreferences.mockReturnValue({
      hasDecision: true,
      consent: { marketing: true },
    });

    const { container } = render(<AdSlot placementKey="dashboard-inline" />);
    const adSlotView = within(container);
    const adSlot = adSlotView.getByLabelText('Sponsored for Today');
    expect(adSlot).toHaveStyle({
      '--ad-slot-min-height': '84px',
      '--ad-slot-reserved-height': '84px',
      '--ad-slot-max-height': '84px',
    });
    expect(adSlot).toHaveAttribute('data-ad-placement', 'Today');
    expect(adSlotView.getByText('Sponsored')).toBeInTheDocument();
    expect(adSlotView.getByText('Sponsored space')).toBeInTheDocument();
  });
});
