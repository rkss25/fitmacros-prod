import { describe, expect, it } from 'vitest';

import {
  getAdPlacementConfig,
  getEnabledAdPlacementKeys,
  shouldRenderAdPlacementForViewer,
} from './adsConfig';

describe('adsConfig placement contract', () => {
  it('keeps enabled authenticated placements compact and fixed-height', () => {
    const placementKeys = getEnabledAdPlacementKeys();

    expect(placementKeys).toEqual([
      'dashboardMain',
      'historyMain',
      'insightsMain',
      'quickLogAfterSticky',
      'templatesMain',
      'profileMain',
    ]);

    placementKeys.forEach((placementKey) => {
      const placement = getAdPlacementConfig(placementKey);
      expect(placement.compact).toBe(true);
      expect(placement.minHeight).toBe(84);
      expect(placement.maxHeight).toBe(84);
      expect(placement.title).toBe('Sponsored');
      expect(placement.description).toBe('Reserved space');
      expect(placement.ignorePremiumGate).toBe(false);
    });
  });

  it('keeps enabled placements protected by the premium ad-free gate', () => {
    getEnabledAdPlacementKeys().forEach((placementKey) => {
      expect(shouldRenderAdPlacementForViewer(placementKey, {
        hasAdFreeAccess: true,
      })).toBe(false);
      expect(shouldRenderAdPlacementForViewer(placementKey, {
        hasAdFreeAccess: false,
      })).toBe(true);
    });
  });
});
