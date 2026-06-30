import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  window.localStorage.clear();
  vi.resetModules();
});

describe('adsQaRuntime', () => {
  it('exposes ads status with compact placement metadata', async () => {
    const { getAdsQaStatus } = await import('./adsQaRuntime');

    const status = getAdsQaStatus();

    expect(status.qaControlsAvailable).toBe(true);
    expect(status.defaultPlaceholderPreview).toBe(true);
    expect(status.placements.length).toBeGreaterThan(0);
    expect(status.placements.every((placement) => placement.compact)).toBe(true);
  });

  it('can enable and reset placeholder preview state', async () => {
    const {
      clearAdsQaState,
      enableAdsPlaceholderPreview,
      getAdsQaState,
    } = await import('./adsQaRuntime');

    expect(enableAdsPlaceholderPreview()).toEqual({
      forcePlaceholder: true,
      bypassConsent: true,
      bypassPremiumGate: true,
      disableDefaultPreview: false,
    });
    expect(getAdsQaState()).toEqual({
      forcePlaceholder: true,
      bypassConsent: true,
      bypassPremiumGate: true,
      disableDefaultPreview: false,
    });

    expect(clearAdsQaState()).toEqual({
      forcePlaceholder: false,
      bypassConsent: false,
      bypassPremiumGate: false,
      disableDefaultPreview: false,
    });
  });
});
