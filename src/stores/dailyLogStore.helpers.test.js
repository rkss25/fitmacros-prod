import { describe, expect, it } from 'vitest';

import { getTodayKey } from '../lib/utils/date';
import {
  getHistoryCacheRequestKey,
  getHistoryLimitFromRequestKey,
  historyRequestIncludesDay,
  parseHistoryCacheRequestKey,
  readCachedSummary,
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
});
