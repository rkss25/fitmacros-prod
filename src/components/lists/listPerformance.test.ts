import { describe, expect, it } from 'vitest';

import {
  createFixedItemLayout,
  getNativeListPerformanceProfile,
  NATIVE_LIST_PERFORMANCE_PROFILES,
  NATIVE_LIST_WORKLOAD_PROFILES,
} from './listPerformance';

describe('native list performance contracts', () => {
  it('provides bounded virtualized-list defaults for each fitmacros workload profile', () => {
    for (const profile of Object.values(NATIVE_LIST_PERFORMANCE_PROFILES)) {
      expect(profile.initialNumToRender).toBeGreaterThan(0);
      expect(profile.maxToRenderPerBatch).toBeGreaterThan(0);
      expect(profile.updateCellsBatchingPeriod).toBeGreaterThanOrEqual(0);
      expect(profile.windowSize).toBeGreaterThan(0);
      expect(profile.windowSize % 2).toBe(1);
    }

    expect(NATIVE_LIST_WORKLOAD_PROFILES.todayEntries).toBe('feed');
    expect(NATIVE_LIST_WORKLOAD_PROFILES.historyDays).toBe('history');
    expect(NATIVE_LIST_WORKLOAD_PROFILES.historyEntries).toBe('dense');
  });

  it('normalizes unsafe performance overrides instead of emitting invalid list values', () => {
    const profile = getNativeListPerformanceProfile('feed', {
      initialNumToRender: 0,
      maxToRenderPerBatch: -4,
      updateCellsBatchingPeriod: -1,
      windowSize: 8,
    });

    expect(profile.initialNumToRender).toBe(NATIVE_LIST_PERFORMANCE_PROFILES.feed.initialNumToRender);
    expect(profile.maxToRenderPerBatch).toBe(NATIVE_LIST_PERFORMANCE_PROFILES.feed.maxToRenderPerBatch);
    expect(profile.updateCellsBatchingPeriod).toBe(NATIVE_LIST_PERFORMANCE_PROFILES.feed.updateCellsBatchingPeriod);
    expect(profile.windowSize).toBe(9);
  });

  it('creates fixed-row offsets that include separators without inflating item length', () => {
    const getItemLayout = createFixedItemLayout(62, 8);

    expect(getItemLayout(null, 0)).toEqual({ index: 0, length: 62, offset: 0 });
    expect(getItemLayout(null, 3)).toEqual({ index: 3, length: 62, offset: 210 });
  });
});
