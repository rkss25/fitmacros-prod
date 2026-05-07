import { describe, expect, it } from 'vitest';
import { computeEngineProgress, getEngineWeightTrend } from './progress';

function buildWeight(dayId, weightKg) {
  return { dayId, weightKg };
}

describe('engine progress', () => {
  it('builds a ready rolling weight trend with direction', () => {
    const result = getEngineWeightTrend({
      todayKey: '2026-04-14',
      weightHistory: [
        buildWeight('2026-04-01', 82.0),
        buildWeight('2026-04-02', 81.9),
        buildWeight('2026-04-03', 81.8),
        buildWeight('2026-04-04', 81.7),
        buildWeight('2026-04-05', 81.6),
        buildWeight('2026-04-06', 81.6),
        buildWeight('2026-04-07', 81.5),
        buildWeight('2026-04-08', 81.2),
        buildWeight('2026-04-09', 81.1),
        buildWeight('2026-04-10', 81.0),
        buildWeight('2026-04-11', 80.9),
        buildWeight('2026-04-12', 80.8),
        buildWeight('2026-04-13', 80.7),
        buildWeight('2026-04-14', 80.6),
      ],
    });

    expect(result.ready).toBe(true);
    expect(result.direction).toBe('down');
    expect(result.latest7DayAvg).toBeLessThan(result.prior7DayAvg);
    expect(result.deltaKg).toBeLessThan(-0.1);
  });

  it('returns not-ready reasons when recent data is insufficient', () => {
    const result = computeEngineProgress({
      todayKey: '2026-04-14',
      weightHistory: [
        buildWeight('2026-04-02', 82.0),
        buildWeight('2026-04-05', 81.8),
        buildWeight('2026-04-10', 81.3),
        buildWeight('2026-04-14', 81.0),
      ],
    });

    expect(result.weightTrend.ready).toBe(false);
    expect(result.weightTrend.reasons).toContain('insufficient_weight_entries_last_14_days');
  });
});
