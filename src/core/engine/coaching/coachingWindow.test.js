import { describe, expect, it } from 'vitest';

import {
  BRAIN_COACHING_WINDOW_DAYS,
  buildBrainCoachingWindow,
  filterDaysToBrainCoachingWindow,
} from './coachingWindow.js';

describe('Brain coaching window', () => {
  it('builds one stable inclusive 30-day coaching range', () => {
    expect(buildBrainCoachingWindow('2026-07-24')).toEqual({
      startDate: '2026-06-25',
      endDate: '2026-07-24',
      days: BRAIN_COACHING_WINDOW_DAYS,
      source: 'canonical_brain_coaching_window',
    });
  });

  it('filters reporting-range data without allowing it to redefine coaching', () => {
    const window = buildBrainCoachingWindow('2026-07-24');
    const days = filterDaysToBrainCoachingWindow([
      { dayId: '2026-07-24' },
      { dayId: '2026-06-25' },
      { dayId: '2026-06-24' },
      { dayId: '2026-08-01' },
    ], window);

    expect(days.map((day) => day.dayId)).toEqual([
      '2026-07-24',
      '2026-06-25',
    ]);
  });
});
