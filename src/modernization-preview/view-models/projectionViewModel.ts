import type { PreviewSimulatorState } from '../state/types';
import { previewProjectionSemanticFixture } from './semanticFixtures';

export type PreviewProjectionTone = 'muted' | 'carbs' | 'info' | 'accent';
export type PreviewProjectionKpiTone = 'accent' | 'info' | 'calories';

export type PreviewProjectionViewModel = {
  outlook: {
    currentWeight: string;
    projectedWeight: string;
    status: string;
    kpis: Array<{
      label: string;
      value: string;
      icon: 'activity' | 'calendar' | 'calories';
      tone: PreviewProjectionKpiTone;
    }>;
  };
  projection: {
    labels: string[];
    summary: string;
    series: Array<{
      key: string;
      label: string;
      tone: PreviewProjectionTone;
      values: number[];
    }>;
  };
  scenarioSummary: Array<{
    label: string;
    value: string;
  }>;
  influences: Array<{
    label: string;
    value: string;
    icon: 'activity' | 'calories' | 'protein' | 'status';
  }>;
  guide: {
    primaryTitle: string;
    primaryDetail: string;
    items: string[];
  };
};

export function buildPreviewProjectionViewModel(simulator: PreviewSimulatorState): PreviewProjectionViewModel {
  return {
    outlook: {
      currentWeight: `${simulator.currentWeightKg.toFixed(1)} kg`,
      projectedWeight: `${previewProjectionSemanticFixture.projectedWeightKg.toFixed(1)} kg`,
      status: previewProjectionSemanticFixture.status,
      kpis: [
        {
          label: 'Avg. weekly change',
          value: formatSigned(previewProjectionSemanticFixture.averageWeeklyChangeKg, 2, ' kg'),
          icon: 'activity',
          tone: 'accent',
        },
        {
          label: 'Estimated time to goal',
          value: `${simulator.horizonWeeks} weeks`,
          icon: 'calendar',
          tone: 'info',
        },
        {
          label: 'Avg. daily calories',
          value: `${simulator.calories.toLocaleString()} kcal`,
          icon: 'calories',
          tone: 'calories',
        },
      ],
    },
    projection: {
      labels: [...previewProjectionSemanticFixture.projectionLabels],
      summary: 'Weeks',
      series: previewProjectionSemanticFixture.projectionSeries.map((series) => ({
        key: series.key,
        label: series.label,
        tone: series.tone,
        values: [...series.values],
      })),
    },
    scenarioSummary: [
      { label: 'Calories', value: `${simulator.calories} kcal` },
      { label: 'Protein', value: `${simulator.proteinG} g` },
      { label: 'Carbs', value: `${simulator.carbsG} g` },
      { label: 'Fat', value: `${simulator.fatG} g` },
      { label: 'Activity', value: titleCase(simulator.activityLevel) },
      { label: 'Horizon', value: `${simulator.horizonWeeks} weeks` },
    ],
    influences: [
      { label: 'Execution', value: `${Math.round(simulator.execution * 100)}%`, icon: 'activity' },
      { label: 'Calorie bias', value: formatBias(simulator.calorieBias), icon: 'calories' },
      { label: 'Activity bias', value: formatBias(simulator.activityBias), icon: 'activity' },
      { label: 'Protein bias', value: formatBias(simulator.proteinBias), icon: 'protein' },
      { label: 'Recovery', value: recoveryLabel(simulator.recoveryQuality), icon: 'status' },
    ],
    guide: {
      primaryTitle: previewProjectionSemanticFixture.guide.primaryTitle,
      primaryDetail: previewProjectionSemanticFixture.guide.primaryDetail,
      items: [...previewProjectionSemanticFixture.guide.items],
    },
  };
}

function formatBias(value: number) {
  return value === 0 ? '0%' : `${value > 0 ? '+' : ''}${Math.round(value * 100)}%`;
}

function recoveryLabel(value: number) {
  return value >= 0.85 ? 'Normal' : value >= 0.65 ? 'Moderate' : 'Low';
}

function titleCase(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatSigned(value: number, digits: number, suffix: string) {
  const magnitude = Math.abs(value).toFixed(digits);
  if (Math.abs(value) < 0.0001) return `0.${'0'.repeat(digits)}${suffix}`;
  return `${value > 0 ? '+' : '−'}${magnitude}${suffix}`;
}
