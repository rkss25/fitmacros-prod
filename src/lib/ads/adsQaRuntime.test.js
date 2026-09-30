import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  window.localStorage.clear();
  vi.resetModules();
});

describe('adsQaRuntime', () => {
  it('exposes ads status with compact placement metadata and live host guardrails', async () => {
    const { getAdsQaStatus } = await import('./adsQaRuntime');
    const status = getAdsQaStatus();
    expect(status.qaControlsAvailable).toBe(true);
    expect(status.defaultPlaceholderPreview).toBe(true);
    expect(status.liveAdsEnabled).toBe(false);
    expect(status.allowedLiveHostnames).toEqual(['fitmacros.app', 'www.fitmacros.app']);
    expect(status.placements.length).toBeGreaterThan(0);
    expect(status.placements.every((placement) => placement.compact)).toBe(true);
    expect(status.placements.every((placement) => placement.adsenseSlotEnvVar)).toBe(true);
  });

  it('can enable and reset placeholder preview state', async () => {
    const { clearAdsQaState, enableAdsPlaceholderPreview, getAdsQaState } = await import('./adsQaRuntime');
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

  it('does not allow QA bypass controls on production hosts outside dev builds', async () => {
    const { canUseAdsQaControls } = await import('./adsQaRuntime');
    expect(canUseAdsQaControls({ window: { location: { hostname: 'fitmacros.app' } } }, { isDevBuild: false })).toBe(false);
    expect(canUseAdsQaControls({ window: { location: { hostname: 'www.fitmacros.app' } } }, { isDevBuild: false })).toBe(false);
    expect(canUseAdsQaControls({ window: { location: { hostname: 'localhost' } } }, { isDevBuild: false })).toBe(true);
    expect(canUseAdsQaControls({ window: { location: { hostname: 'demo.local-credentialless.webcontainer.io' } } }, { isDevBuild: false })).toBe(true);
  });
});
