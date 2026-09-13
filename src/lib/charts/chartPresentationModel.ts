import {
  CHART_PERCENT_TICKS,
  buildBalancedChartTicks,
  buildBalancedDivergingChartTicks,
  buildEvenChartTicks,
  buildLinearChartTicks,
} from './chartScale.js';

export type ChartTone =
  | 'calories'
  | 'protein'
  | 'carbs'
  | 'fat'
  | 'consistency'
  | 'adherence'
  | 'baseline'
  | 'sustainable'
  | 'adaptive'
  | 'target'
  | 'accent'
  | 'muted';

export type ChartSeriesPresentation = {
  key: string;
  label: string;
  tone: ChartTone;
  kind: 'line' | 'area';
  dashed?: boolean;
  stack?: boolean;
  strokeOpacity?: number;
  strokeWidth?: number;
};

export type ChartReferencePresentation = {
  value: number;
  label?: string;
  tone: ChartTone;
  dashed?: boolean;
};

export type CartesianChartPresentationModel = {
  id: string;
  chartType: string;
  domain: readonly [number, number];
  ticks: readonly number[];
  series: readonly ChartSeriesPresentation[];
  referenceLines: readonly ChartReferencePresentation[];
  accessibilitySummary: string;
  interaction: 'scrub';
  xAxisTicks?: readonly number[];
  xAxisMode?: 'category' | 'week' | 'date';
};

function safeData(card: any) {
  return Array.isArray(card?.data) ? card.data : [];
}

function buildSummary(card: any) {
  const parts = [card?.title, card?.value, card?.subtitle]
    .map((value) => String(value || '').trim())
    .filter(Boolean);
  const count = safeData(card).length;
  if (count) parts.push(`${count} data points`);
  return parts.join('. ');
}

export function buildInsightsChartPresentationModel(card: any): CartesianChartPresentationModel {
  const data = safeData(card);
  const chartType = String(card?.chartType || '');
  const base = {
    id: String(card?.id || chartType || 'insights-chart'),
    chartType,
    accessibilitySummary: buildSummary(card),
    interaction: 'scrub' as const,
  };

  if (chartType === 'calorie-trend') {
    const maxValue = Math.max(
      ...data.flatMap((day: any) => [Number(day?.value || 0), Number(day?.target || 0)]),
      Number(card?.targetValue || 0),
      0,
    );
    const ticks = buildBalancedChartTicks(maxValue * 1.15, 300);
    return {
      ...base,
      domain: [0, ticks[ticks.length - 1] || 3000],
      ticks,
      series: [
        { key: 'target', label: 'Target', tone: 'calories', kind: 'line', dashed: true, strokeOpacity: 0.45 },
        { key: 'value', label: 'Calories', tone: 'calories', kind: 'line' },
      ],
      referenceLines: [],
    };
  }

  if (chartType === 'macro-intake-trend') {
    const targetValues = Object.values(card?.targetValues || {}).map(Number);
    const maxValue = Math.max(
      ...data.flatMap((day: any) => [
        Number(day?.protein || 0), Number(day?.carbs || 0), Number(day?.fat || 0),
        Number(day?.proteinTarget || 0), Number(day?.carbsTarget || 0), Number(day?.fatTarget || 0),
      ]),
      ...targetValues,
      0,
    );
    const ticks = buildBalancedChartTicks(maxValue * 1.15, 25);
    return {
      ...base,
      domain: [0, ticks[ticks.length - 1] || 300],
      ticks,
      series: [
        { key: 'proteinTarget', label: 'Protein target', tone: 'protein', kind: 'line', dashed: true, strokeOpacity: 0.4 },
        { key: 'carbsTarget', label: 'Carbs target', tone: 'carbs', kind: 'line', dashed: true, strokeOpacity: 0.4 },
        { key: 'fatTarget', label: 'Fat target', tone: 'fat', kind: 'line', dashed: true, strokeOpacity: 0.4 },
        { key: 'protein', label: 'Protein', tone: 'protein', kind: 'line' },
        { key: 'carbs', label: 'Carbs', tone: 'carbs', kind: 'line' },
        { key: 'fat', label: 'Fat', tone: 'fat', kind: 'line' },
      ],
      referenceLines: [],
    };
  }

  if (chartType === 'macro-split-trend') {
    const maxValue = Math.max(
      ...data.map((day: any) => Number(day?.protein || 0) + Number(day?.carbs || 0) + Number(day?.fat || 0)),
      0,
    );
    const ticks = buildBalancedChartTicks(maxValue * 1.15, 300);
    return {
      ...base,
      domain: [0, ticks[ticks.length - 1] || 3000],
      ticks,
      series: [
        { key: 'protein', label: 'Protein', tone: 'protein', kind: 'area', stack: true },
        { key: 'carbs', label: 'Carbs', tone: 'carbs', kind: 'area', stack: true },
        { key: 'fat', label: 'Fat', tone: 'fat', kind: 'area', stack: true },
      ],
      referenceLines: [],
    };
  }

  if (chartType === 'macro-adherence-trend') {
    return {
      ...base,
      domain: [0, 100],
      ticks: CHART_PERCENT_TICKS,
      series: [
        { key: 'protein', label: 'Protein', tone: 'protein', kind: 'line' },
        { key: 'carbs', label: 'Carbs', tone: 'carbs', kind: 'line' },
        { key: 'fat', label: 'Fat', tone: 'fat', kind: 'line' },
      ],
      referenceLines: [],
    };
  }

  if (chartType === 'consistency-adherence-trend') {
    return {
      ...base,
      domain: [0, 100],
      ticks: CHART_PERCENT_TICKS,
      series: [
        { key: 'consistency', label: 'Consistency', tone: 'consistency', kind: 'line' },
        { key: 'adherence', label: 'Adherence', tone: 'adherence', kind: 'line' },
      ],
      referenceLines: [],
    };
  }

  const values = data.map((day: any) => Number(day?.value || 0));
  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values, 0);
  const ticks = buildBalancedDivergingChartTicks(minValue * 1.15, maxValue * 1.15, 150);
  return {
    ...base,
    chartType: chartType || 'weight-analysis-trend',
    domain: [ticks[0] ?? -450, ticks[ticks.length - 1] ?? 450],
    ticks,
    series: [{ key: 'value', label: 'Energy balance', tone: 'calories', kind: 'line' }],
    referenceLines: [{ value: 0, label: 'Neutral', tone: 'muted' }],
  };
}

export function buildProjectionChartPresentationModel({
  chart,
  scenario,
  compact = false,
}: {
  chart: any;
  scenario?: any;
  compact?: boolean;
}): CartesianChartPresentationModel {
  const points = Array.isArray(chart?.points) ? chart.points : [];
  const maxWeek = Math.max(...points.map((point: any) => Number(point?.week || 0)), 0);
  const targetTickCount = compact ? 7 : maxWeek <= 14 ? 8 : maxWeek <= 28 ? 10 : 12;
  const axisMode = scenario?.planningMode === 'targetDate' ? 'date' : 'week';
  const start = points[0]?.realisticWeight ?? points[0]?.adaptiveWeight;
  const latest = points[points.length - 1]?.adaptiveWeight ?? points[points.length - 1]?.realisticWeight;
  const target = points[0]?.targetWeight;

  return {
    id: 'projection-chart',
    chartType: 'projection-weight-trend',
    domain: [Number(chart?.yMin || 0), Number(chart?.yMax || 1)],
    ticks: buildLinearChartTicks(chart?.yMin, chart?.yMax, compact ? 4 : 5, 1),
    series: [
      { key: 'baselineWeight', label: 'Baseline', tone: 'baseline', kind: 'line', strokeWidth: 1 },
      { key: 'sustainableWeight', label: 'Sustainable', tone: 'sustainable', kind: 'line', strokeWidth: 1 },
      { key: 'adaptiveWeight', label: 'Adaptive', tone: 'adaptive', kind: 'line', strokeWidth: 1.4 },
    ],
    referenceLines: Number.isFinite(Number(target))
      ? [{ value: Number(target), label: 'Target', tone: 'target', dashed: true }]
      : [],
    xAxisTicks: buildEvenChartTicks(maxWeek, targetTickCount),
    xAxisMode: axisMode,
    interaction: 'scrub',
    accessibilitySummary: [
      'Projection weight trend',
      Number.isFinite(Number(start)) ? `Start ${Number(start).toFixed(1)} kilograms` : '',
      Number.isFinite(Number(target)) ? `Target ${Number(target).toFixed(1)} kilograms` : '',
      Number.isFinite(Number(latest)) ? `Adaptive projection ${Number(latest).toFixed(1)} kilograms` : '',
      `${points.length} data points`,
    ].filter(Boolean).join('. '),
  };
}

export function buildTodayProgressPresentationModel(cards: any[] = []) {
  return (Array.isArray(cards) ? cards : []).map((card) => {
    const current = Number(card?.current || 0);
    const target = Number(card?.target || 0);
    const ratio = target > 0 ? current / target : 0;
    return {
      key: String(card?.key || card?.label || 'metric'),
      label: String(card?.label || ''),
      current,
      target,
      unit: String(card?.unit || ''),
      ratio: Math.max(0, ratio),
      progress: Math.min(Math.max(ratio, 0), 1),
      percent: target > 0 ? Math.round(ratio * 100) : 0,
    };
  });
}
