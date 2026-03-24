import { describe, expect, it } from 'vitest';
import {
  AdherenceCalculator,
  getSelectedHistory,
  InsightPrioritizer,
  LoggingQualityCalculator,
  ProjectionCalculator,
  RecoveryCalculator,
  TrendCalculator,
  WeekdayPatternCalculator,
} from './insightCalculators';

const activeTarget = {
  kcal: 2000,
  proteinG: 150,
  carbsG: 180,
  fatG: 65,
};

const historyDays = [
  { dayId: '2026-03-01', totals: { kcal: 2050, proteinG: 155, carbsG: 175, fatG: 66 }, entryCount: 4 },
  { dayId: '2026-03-02', totals: { kcal: 2250, proteinG: 115, carbsG: 210, fatG: 72 }, entryCount: 2 },
  { dayId: '2026-03-03', totals: { kcal: 1890, proteinG: 162, carbsG: 170, fatG: 58 }, entryCount: 5 },
  { dayId: '2026-03-04', totals: { kcal: 2360, proteinG: 122, carbsG: 208, fatG: 77 }, entryCount: 2 },
  { dayId: '2026-03-05', totals: { kcal: 1960, proteinG: 151, carbsG: 181, fatG: 64 }, entryCount: 4 },
  { dayId: '2026-03-06', totals: { kcal: 2300, proteinG: 130, carbsG: 204, fatG: 75 }, entryCount: 2 },
  { dayId: '2026-03-07', totals: { kcal: 1940, proteinG: 158, carbsG: 176, fatG: 62 }, entryCount: 4 },
];

describe('insight calculators', () => {
  it('calculates adherence and logging coverage', () => {
    const selectedHistory = getSelectedHistory(historyDays, 7);
    const adherence = AdherenceCalculator.calculate({ selectedHistory, activeTarget, selectedPeriodDays: 7 });

    expect(adherence.loggedDays).toBe(7);
    expect(adherence.loggingCoverage).toBe(100);
    expect(adherence.proteinHitRate).toBeGreaterThan(40);
    expect(adherence.proteinHitRate).toBeLessThan(80);
  });

  it('detects weekday risk and logging quality gap', () => {
    const selectedHistory = getSelectedHistory(historyDays, 7);
    const weekdayPatterns = WeekdayPatternCalculator.calculate({ selectedHistory, activeTarget });
    const loggingQuality = LoggingQualityCalculator.calculate({ selectedHistory, activeTarget });

    expect(weekdayPatterns.riskiestWeekday).not.toBeNull();
    expect(loggingQuality.lowLoggingDayCount).toBe(3);
    expect(loggingQuality.loggingGap).toBeGreaterThan(0);
  });

  it('builds a prioritized hero insight with confidence', () => {
    const selectedHistory = getSelectedHistory(historyDays, 7);
    const adherence = AdherenceCalculator.calculate({ selectedHistory, activeTarget, selectedPeriodDays: 7 });
    const trend = TrendCalculator.calculate({ selectedHistory, activeTarget });
    const weekdayPatterns = WeekdayPatternCalculator.calculate({ selectedHistory, activeTarget });
    const loggingQuality = LoggingQualityCalculator.calculate({ selectedHistory, activeTarget });
    const recovery = RecoveryCalculator.calculate({ selectedHistory, activeTarget });
    const projection = ProjectionCalculator.calculate({ selectedHistory, activeTarget, selectedPeriodDays: 7, analytics: adherence });
    const heroInsight = InsightPrioritizer.calculate({ adherence, trend, weekdayPatterns, loggingQuality, recovery, projection, activeTarget });

    expect(heroInsight.title.length).toBeGreaterThan(10);
    expect(heroInsight.recommendation.length).toBeGreaterThan(10);
    expect(heroInsight.confidence).toBeGreaterThanOrEqual(0);
  });
});
