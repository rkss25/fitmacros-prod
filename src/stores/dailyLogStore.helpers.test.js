import { describe, expect, it } from 'vitest';

import { getTodayKey } from '../lib/utils/date';
import { readCachedSummary } from './dailyLogStore.helpers';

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
});
