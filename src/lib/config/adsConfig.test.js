import { describe, expect, it } from 'vitest';
import { adsConfig, getAdPlacementConfig, getAdsenseSlotEnvironmentKey, getEnabledAdPlacementKeys, isAdSenseConfiguredForPlacement, shouldRenderAdPlacementForViewer } from './adsConfig';
describe('adsConfig placement contract', () => {
  it('keeps enabled authenticated placements compact and fixed-height', () => {
    const placementKeys = getEnabledAdPlacementKeys();
    expect(placementKeys).toEqual(['dashboardMain', 'historyMain', 'insightsMain', 'quickLogAfterSticky', 'templatesMain']);
    placementKeys.forEach((placementKey) => { const placement = getAdPlacementConfig(placementKey); expect(placement.compact).toBe(true); expect(placement.minHeight).toBe(84); expect(placement.maxHeight).toBe(84); expect(placement.title).toBe('Sponsored'); expect(placement.description).toBe('Reserved space'); expect(placement.ignorePremiumGate).toBe(false); });
  });
  it('keeps enabled placements protected by the premium ad-free gate', () => {
    getEnabledAdPlacementKeys().forEach((placementKey) => { expect(shouldRenderAdPlacementForViewer(placementKey, { hasAdFreeAccess: true })).toBe(false); expect(shouldRenderAdPlacementForViewer(placementKey, { hasAdFreeAccess: false })).toBe(true); });
  });
  it('keeps live AdSense off and publisher IDs environment-owned until explicitly configured', () => { expect(adsConfig.adsense.liveAdsEnabled).toBe(false); expect(adsConfig.adsense.liveAdsEnabledEnvVar).toBe('VITE_ADSENSE_LIVE_ENABLED'); expect(adsConfig.adsense.publisherId).toBe(''); expect(adsConfig.adsense.publisherIdEnvVar).toBe('VITE_ADSENSE_PUBLISHER_ID'); });
  it('keeps live host and native shell rules centralized', () => { expect(adsConfig.runtime.allowedLiveHostnames).toEqual(['fitmacros.app', 'www.fitmacros.app']); expect(adsConfig.runtime.blockNativeShell).toBe(true); expect(adsConfig.runtime.blockLocalhost).toBe(true); expect(adsConfig.runtime.blockWebContainers).toBe(true); expect(adsConfig.runtime.blockStaging).toBe(true); expect(adsConfig.runtime.blockPreviewDeployments).toBe(true); });
  it('uses separate environment-owned slot IDs per placement', () => {
    expect(getAdsenseSlotEnvironmentKey('dashboardMain')).toBe('VITE_ADSENSE_SLOT_DASHBOARD_MAIN');
    expect(getAdsenseSlotEnvironmentKey('historyMain')).toBe('VITE_ADSENSE_SLOT_HISTORY_MAIN');
    expect(getAdsenseSlotEnvironmentKey('insightsMain')).toBe('VITE_ADSENSE_SLOT_INSIGHTS_MAIN');
    expect(getAdsenseSlotEnvironmentKey('quickLogAfterSticky')).toBe('VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY');
    expect(getAdsenseSlotEnvironmentKey('templatesMain')).toBe('VITE_ADSENSE_SLOT_TEMPLATES_MAIN');
    getEnabledAdPlacementKeys().forEach((placementKey) => { const placement = getAdPlacementConfig(placementKey); expect(placement.adsenseSlotEnvVar).toBe(getAdsenseSlotEnvironmentKey(placementKey)); expect(placement.adsenseSlotId).toBe(''); expect(isAdSenseConfiguredForPlacement(placementKey)).toBe(false); });
  });
});
