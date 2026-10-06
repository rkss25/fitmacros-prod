import type { PreviewProfile } from '../state/types';
import { previewInsightsSemanticFixture } from './semanticFixtures';

export type PreviewInsightMetric = 'Calories' | 'Protein' | 'Carbs' | 'Fat' | 'Weight';

type TrendValues = {
  actual: readonly number[];
  target: readonly number[];
  unit: string;
  periodWeeks?: number;
};

export type PreviewInsightsViewModel = {
  overallProgress: {
    score: number;
    status: string;
    currentWeight: string;
    targetWeight: string;
    dimensions: Array<{ label: string; score: number; detail: string }>;
    note: string;
  };
  trend: {
    metric: PreviewInsightMetric;
    labels: string[];
    summary: string;
    series: Array<{
      key: 'actual' | 'target';
      label: string;
      role: 'actual' | 'target';
      values: number[];
      showPoints?: boolean;
    }>;
    kpis: Array<{ label: string; value: string }>;
  };
  guide: {
    primaryTitle: string;
    primaryDetail: string;
    items: string[];
  };
};

export function buildPreviewInsightsViewModel({
  profile,
  metric,
}: {
  profile: PreviewProfile;
  metric: PreviewInsightMetric;
}): PreviewInsightsViewModel {
  const values = previewInsightsSemanticFixture.trends[metric] as TrendValues;

  return {
    overallProgress: {
      score: previewInsightsSemanticFixture.overallProgress.score,
      status: previewInsightsSemanticFixture.overallProgress.status,
      currentWeight: `${profile.currentWeightKg.toFixed(1)} kg`,
      targetWeight: `${profile.targetWeightKg.toFixed(1)} kg`,
      dimensions: previewInsightsSemanticFixture.overallProgress.dimensions.map((item) => ({ ...item })),
      note: previewInsightsSemanticFixture.overallProgress.note,
    },
    trend: {
      metric,
      labels: [...previewInsightsSemanticFixture.trendLabels],
      summary: 'Actual vs Target',
      series: [
        {
          key: 'actual',
          label: `Actual ${metric.toLowerCase()}`,
          role: 'actual',
          values: [...values.actual],
          showPoints: true,
        },
        {
          key: 'target',
          label: `Target ${metric.toLowerCase()}`,
          role: 'target',
          values: [...values.target],
        },
      ],
      kpis: buildTrendKpis(metric, values),
    },
    guide: {
      primaryTitle: previewInsightsSemanticFixture.guide.primaryTitle,
      primaryDetail: previewInsightsSemanticFixture.guide.primaryDetail,
      items: [...previewInsightsSemanticFixture.guide.items],
    },
  };
}

function buildTrendKpis(metric: PreviewInsightMetric, values: TrendValues) {
  if (metric === 'Weight') {
    const first = values.actual[0] ?? 0;
    const current = values.actual.at(-1) ?? first;
    const periodChange = current - first;
    const periodWeeks = values.periodWeeks ?? 4;
    const weeklyRate = periodWeeks > 0 ? periodChange / periodWeeks : 0;

    return [
      { label: 'Current', value: `${current.toFixed(1)} kg` },
      { label: 'This period', value: formatSigned(periodChange, 1, ' kg') },
      { label: 'Avg. rate', value: formatSigned(weeklyRate, 1, ' kg/wk') },
    ];
  }

  const average = values.actual.reduce((sum, value) => sum + value, 0) / values.actual.length;
  const target = values.target[0] ?? 0;
  const difference = average - target;
  const format = (value: number) => metric === 'Calories'
    ? `${Math.round(value).toLocaleString()} kcal`
    : `${Math.round(value)} g`;

  return [
    { label: 'Daily avg.', value: format(average) },
    { label: 'Target', value: format(target) },
    { label: 'Avg. difference', value: `${difference >= 0 ? '+' : '−'}${format(Math.abs(difference))}` },
  ];
}

function formatSigned(value: number, digits: number, suffix: string) {
  const magnitude = Math.abs(value).toFixed(digits);
  if (Math.abs(value) < 0.0001) return `0.0${suffix}`;
  return `${value > 0 ? '+' : '−'}${magnitude}${suffix}`;
}
