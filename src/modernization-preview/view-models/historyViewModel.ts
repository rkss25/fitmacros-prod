import type { PreviewFoodLog } from '../state/types';
import { previewHistorySemanticFixture } from './semanticFixtures';

export type PreviewHistorySummaryMode = 'total' | 'average';

export type PreviewHistoryViewModel = Readonly<{
  dailyData: ReadonlyArray<Readonly<{
    dateKey: string;
    label: string;
    foods: number;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  }>>;
  summaryMetrics: ReadonlyArray<Readonly<{
    label: 'Calories' | 'Protein' | 'Carbs' | 'Fat';
    value: number;
    target: number;
    unit: 'kcal' | 'g';
  }>>;
  adjustmentLogs: ReadonlyArray<PreviewFoodLog>;
  adjustmentTotals: Readonly<{
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  }>;
  adjustmentDateLabel: string;
  historyMaximumDate: string;
  adjustmentMaximumDate: string;
}>;

export function buildPreviewHistoryViewModel({
  foodLogs,
  adjustmentDate,
  summaryMode,
}: {
  foodLogs: readonly PreviewFoodLog[];
  adjustmentDate: string;
  summaryMode: PreviewHistorySummaryMode;
}): PreviewHistoryViewModel {
  const adjustmentLogs = foodLogs
    .filter((item) => item.timestamp.startsWith(adjustmentDate))
    .slice()
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const adjustmentTotals = sumFoodLogs(adjustmentLogs);
  const divisor = summaryMode === 'average' ? previewHistorySemanticFixture.summaryPeriodDays : 1;

  return {
    dailyData: buildDailyBreakdown(foodLogs),
    summaryMetrics: [
      {
        label: 'Calories',
        value: previewHistorySemanticFixture.totals.calories / divisor,
        target: previewHistorySemanticFixture.targets.calories / divisor,
        unit: 'kcal',
      },
      {
        label: 'Protein',
        value: previewHistorySemanticFixture.totals.protein / divisor,
        target: previewHistorySemanticFixture.targets.protein / divisor,
        unit: 'g',
      },
      {
        label: 'Carbs',
        value: previewHistorySemanticFixture.totals.carbs / divisor,
        target: previewHistorySemanticFixture.targets.carbs / divisor,
        unit: 'g',
      },
      {
        label: 'Fat',
        value: previewHistorySemanticFixture.totals.fats / divisor,
        target: previewHistorySemanticFixture.targets.fats / divisor,
        unit: 'g',
      },
    ],
    adjustmentLogs,
    adjustmentTotals,
    adjustmentDateLabel: formatPreviewLongDate(adjustmentDate),
    historyMaximumDate: previewHistorySemanticFixture.historyMaximumDate,
    adjustmentMaximumDate: previewHistorySemanticFixture.adjustmentMaximumDate,
  };
}

export function shiftPreviewHistoryDate(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function buildDailyBreakdown(logs: readonly PreviewFoodLog[]) {
  const baseDates = Array.from(
    { length: previewHistorySemanticFixture.dailyBreakdownDays },
    (_, index) => {
      const date = new Date(`${previewHistorySemanticFixture.referenceDate}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() - index);
      return date.toISOString().slice(0, 10);
    },
  );

  return baseDates.map((dateKey, index) => {
    const actual = logs.filter((item) => item.timestamp.startsWith(dateKey));
    const fallbackFoods = Math.max(5, 8 - (index % 4));
    const actualTotals = sumFoodLogs(actual);

    return {
      dateKey,
      label: formatPreviewShortDate(dateKey),
      foods: actual.length || fallbackFoods,
      calories: actual.length ? actualTotals.calories : 1842 + index * 43,
      protein: actual.length ? actualTotals.protein : 117 + index * 2,
      carbs: actual.length ? actualTotals.carbs : 210 - index * 3,
      fats: actual.length ? actualTotals.fats : 45 + (index % 3) * 3,
    };
  });
}

function sumFoodLogs(logs: readonly PreviewFoodLog[]) {
  return logs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
}

function formatPreviewLongDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatPreviewShortDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
