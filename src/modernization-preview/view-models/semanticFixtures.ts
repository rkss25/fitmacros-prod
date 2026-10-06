export const PREVIEW_REFERENCE_DATE = '2026-09-27';
export const PREVIEW_REFERENCE_MEAL_HOUR = 12;

export const previewInsightsSemanticFixture = {
  overallProgress: {
    score: 84,
    status: 'On track',
    dimensions: [
      { label: 'Completeness', score: 90, detail: '28 / 30 days logged' },
      { label: 'Consistency', score: 87, detail: 'Based on logged days' },
      { label: 'Adherence', score: 82, detail: 'On-target days' },
    ],
    note: "You're making good progress with your nutrition and activity.",
  },
  trendLabels: ['Aug 26', 'Sep 2', 'Sep 9', 'Sep 16', 'Sep 23', 'Sep 27', 'Sep 30'],
  trends: {
    Calories: {
      actual: [2380, 2210, 2240, 2050, 1860, 1810, 1842],
      target: [2000, 2000, 2000, 2000, 2000, 2000, 2000],
      unit: 'kcal',
    },
    Protein: {
      actual: [128, 145, 137, 152, 148, 141, 142],
      target: [150, 150, 150, 150, 150, 150, 150],
      unit: 'g',
    },
    Carbs: {
      actual: [226, 211, 219, 204, 198, 210, 206],
      target: [220, 220, 220, 220, 220, 220, 220],
      unit: 'g',
    },
    Fat: {
      actual: [67, 72, 66, 69, 62, 64, 65],
      target: [70, 70, 70, 70, 70, 70, 70],
      unit: 'g',
    },
    Weight: {
      actual: [79.4, 79.1, 78.9, 78.6, 78.4, 78.3, 78.2],
      target: [72, 72, 72, 72, 72, 72, 72],
      unit: 'kg',
      periodWeeks: 4,
    },
  },
  guide: {
    primaryTitle: "You're making good progress!",
    primaryDetail: 'Your recent data shows steady progress toward your nutrition and weight goals.',
    items: [
      'Your logging coverage is strong enough to reveal useful patterns.',
      'Your calorie intake has stayed close to target on most logged days.',
      'Keep aiming for steady adherence rather than perfect days.',
    ],
  },
} as const;

export const previewProjectionSemanticFixture = {
  projectedWeightKg: 75.6,
  status: 'Likely to reach goal',
  averageWeeklyChangeKg: -0.22,
  projectionLabels: ['0', '2', '4', '6', '8', '10', '12'],
  projectionSeries: [
    { key: 'baseline', label: 'Baseline', tone: 'muted', values: [78.2, 78.0, 77.8, 77.5, 77.2, 76.9, 76.7] },
    { key: 'sustainable', label: 'Sustainable', tone: 'carbs', values: [78.2, 77.7, 77.2, 76.7, 76.3, 76.0, 75.8] },
    { key: 'adaptive', label: 'Adaptive', tone: 'info', values: [78.2, 77.5, 76.8, 76.2, 75.8, 75.7, 75.6] },
    { key: 'target', label: 'Target', tone: 'accent', values: [75.0, 75.0, 75.0, 75.0, 75.0, 75.0, 75.0] },
  ],
  guide: {
    primaryTitle: "You're likely to reach your goal",
    primaryDetail: 'This scenario remains reachable if the assumptions are followed consistently.',
    items: [
      'Maintain consistency and adjust based on observed progress.',
      'Use the projected paths as guidance rather than guaranteed outcomes.',
      'This simulation does not change your saved targets.',
    ],
  },
} as const;

export const previewHistorySemanticFixture = {
  referenceDate: PREVIEW_REFERENCE_DATE,
  historyMaximumDate: '2026-09-27',
  adjustmentMaximumDate: '2026-09-26',
  dailyBreakdownDays: 20,
  summaryPeriodDays: 30,
  totals: {
    calories: 42680,
    protein: 3720,
    carbs: 4050,
    fats: 1440,
  },
  targets: {
    calories: 60000,
    protein: 4500,
    carbs: 7500,
    fats: 2100,
  },
} as const;
