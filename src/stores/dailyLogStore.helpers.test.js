import { describe, expect, it } from 'vitest';

import { getTodayKey } from '../lib/utils/date';
import {
  getHistoryCacheRequestKey,
  getHistoryLimitFromRequestKey,
  historyRequestIncludesDay,
  parseHistoryCacheRequestKey,
  readCachedSummary,
  reconcileHistoryCacheTimestampsAfterRemoval,
  removeHistorySummaryFromCaches,
  upsertHistorySummaryInCaches,
} from './dailyLogStore.helpers';

describe('dailyLogStore helpers', () => {
  it('does not treat stale previous-day todaySummary as the current Today cache', () => {
    const todayKey = getTodayKey();
    const staleDayKey = todayKey === '2026-07-05' ? '2026-07-04' : '2026-07-05';

    const result = readCachedSummary({
      todaySummary: { dayId: staleDayKey, totals: { kcal: 300 } },
      daySummary: null,
      historyDays: [],
    }, todayKey);

    expect(result).toBeNull();
  });

  it('returns the current-day todaySummary when the day id matches', () => {
    const todayKey = getTodayKey();
    const summary = { dayId: todayKey, totals: { kcal: 300 } };

    const result = readCachedSummary({
      todaySummary: summary,
      daySummary: null,
      historyDays: [],
    }, todayKey);

    expect(result).toBe(summary);
  });

  it('includes the full requested range in history cache identity', () => {
    const juneKey = getHistoryCacheRequestKey('user-1', 30, {
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });
    const julyKey = getHistoryCacheRequestKey('user-1', 30, {
      startDayKey: '2026-07-01',
      endDayKey: '2026-07-30',
    });

    expect(juneKey).not.toBe(julyKey);
    expect(parseHistoryCacheRequestKey(juneKey)).toEqual({
      uid: 'user-1',
      limit: 30,
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });
    expect(getHistoryLimitFromRequestKey(juneKey)).toBe(30);
  });

  it('updates only caches whose requested range contains the changed day', () => {
    const juneKey = getHistoryCacheRequestKey('user-1', 30, {
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });
    const julyKey = getHistoryCacheRequestKey('user-1', 30, {
      startDayKey: '2026-07-01',
      endDayKey: '2026-07-30',
    });

    const next = upsertHistorySummaryInCaches({
      [juneKey]: [{ dayId: '2026-06-20', totals: { kcal: 1000 } }],
      [julyKey]: [{ dayId: '2026-07-20', totals: { kcal: 1200 } }],
    }, { dayId: '2026-07-24', totals: { kcal: 1800 } });

    expect(historyRequestIncludesDay(juneKey, '2026-07-24')).toBe(false);
    expect(next[juneKey].map((day) => day.dayId)).toEqual(['2026-06-20']);
    expect(next[julyKey].map((day) => day.dayId)).toContain('2026-07-24');
  });

  it('invalidates only an underfilled bounded cache when more matching data exists', () => {
    const juneKey = getHistoryCacheRequestKey('user-1', 3, {
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });
    const julyKey = getHistoryCacheRequestKey('user-1', 3, {
      startDayKey: '2026-07-01',
      endDayKey: '2026-07-31',
    });
    const caches = {
      [juneKey]: [
        { dayId: '2026-06-30' },
        { dayId: '2026-06-29' },
        { dayId: '2026-06-28' },
      ],
      [julyKey]: [
        { dayId: '2026-07-31' },
        { dayId: '2026-07-30' },
        { dayId: '2026-07-29' },
      ],
    };
    const nextCaches = removeHistorySummaryFromCaches(caches, '2026-06-29');
    const nextTimestamps = reconcileHistoryCacheTimestampsAfterRemoval(
      { [juneKey]: 100, [julyKey]: 200 },
      nextCaches,
      { [juneKey]: true, [julyKey]: true },
      999,
      '2026-06-29'
    );

    expect(nextCaches[juneKey]).toHaveLength(2);
    expect(nextTimestamps[juneKey]).toBe(0);
    expect(nextTimestamps[julyKey]).toBe(200);
  });

  it('keeps a final bounded page fresh when no additional data exists', () => {
    const requestKey = getHistoryCacheRequestKey('user-1', 3, {
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });
    const nextCaches = removeHistorySummaryFromCaches({
      [requestKey]: [
        { dayId: '2026-06-30' },
        { dayId: '2026-06-29' },
        { dayId: '2026-06-28' },
      ],
    }, '2026-06-29');
    const nextTimestamps = reconcileHistoryCacheTimestampsAfterRemoval(
      { [requestKey]: 100 },
      nextCaches,
      { [requestKey]: false },
      999,
      '2026-06-29'
    );

    expect(nextCaches[requestKey]).toHaveLength(2);
    expect(nextTimestamps[requestKey]).toBe(999);
  });

  it('keeps unbounded caches fresh after direct removal', () => {
    const requestKey = getHistoryCacheRequestKey('user-1', null, {
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });
    const nextCaches = removeHistorySummaryFromCaches({
      [requestKey]: [{ dayId: '2026-06-30' }, { dayId: '2026-06-29' }],
    }, '2026-06-29');
    const nextTimestamps = reconcileHistoryCacheTimestampsAfterRemoval(
      { [requestKey]: 100 },
      nextCaches,
      { [requestKey]: true },
      999,
      '2026-06-29'
    );

    expect(nextTimestamps[requestKey]).toBe(999);
  });

});
