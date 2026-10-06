import { useMemo, useState } from 'react';

import { InsightsOverallProgressHero, InsightsTrendExplorer } from '../components/Analytics';
import { SectionCard } from '../components/Cards';
import { CountPill, RangeSelector, SegmentedControl } from '../components/Controls';
import { GuideSection } from '../components/Expandable';
import { AuthenticatedScreenShell } from '../components/Shells';
import { ScenarioSummaryCard, SimulatorInfluenceGrid, SimulatorOutlookHero } from '../components/Simulator';
import { ProjectionPathChart, type PreviewChartSeries } from '../charts/TrendChartShell';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewInsightsMode, PreviewRangeSelection } from '../state/types';
import {
  buildPreviewInsightsViewModel,
  type PreviewInsightMetric,
} from '../view-models/insightsViewModel';
import {
  buildPreviewProjectionViewModel,
  type PreviewProjectionKpiTone,
  type PreviewProjectionTone,
} from '../view-models/projectionViewModel';

type InsightRange = PreviewRangeSelection;
type Metric = PreviewInsightMetric;

const INSIGHT_RANGES = ['1W', '1M', '3M', '6M', '1Y'].map((value) => ({ value: value as InsightRange, label: value }));
const TREND_METRICS = ['Calories', 'Protein', 'Carbs', 'Fat', 'Weight'].map((value) => ({ value: value as Metric, label: value }));

export default function PreviewInsightsScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [metric, setMetric] = useState<Metric>('Calories');
  const mode = state.insightsMode;

  const insightsViewModel = useMemo(
    () => buildPreviewInsightsViewModel({ profile: state.profile, metric }),
    [metric, state.profile],
  );
  const projectionViewModel = useMemo(
    () => buildPreviewProjectionViewModel(state.simulator),
    [state.simulator],
  );

  const trendSeries = useMemo<PreviewChartSeries[]>(() => {
    const metricColor = metric === 'Calories'
      ? theme.metrics.calories
      : metric === 'Protein'
        ? theme.metrics.protein
        : metric === 'Carbs'
          ? theme.metrics.carbs
          : metric === 'Fat'
            ? theme.metrics.fats
            : theme.accent.foreground;

    return insightsViewModel.trend.series.map((series) => ({
      key: series.key,
      label: series.label,
      color: series.role === 'target' ? theme.colors.textMuted : metricColor,
      showPoints: series.showPoints,
      values: [...series.values],
    }));
  }, [insightsViewModel.trend.series, metric, theme]);

  const projectionSeries = useMemo<PreviewChartSeries[]>(() => (
    projectionViewModel.projection.series.map((series) => ({
      key: series.key,
      label: series.label,
      color: resolveProjectionToneColor(series.tone, theme),
      values: [...series.values],
    }))
  ), [projectionViewModel.projection.series, theme]);

  return (
    <AuthenticatedScreenShell activeRoute="insights">
      <SegmentedControl<PreviewInsightsMode>
        accessibilityLabel="Insights mode"
        value={mode}
        onChange={(value) => dispatch({ type: 'SET_INSIGHTS_MODE', mode: value })}
        options={[{ value: 'insights', label: 'Insights' }, { value: 'simulator', label: 'Simulator' }]}
      />

      {mode === 'insights' ? (
        <>
          <RangeSelector<InsightRange>
            accessibilityLabel="Insights range"
            value={state.insightsRange}
            onChange={(range) => dispatch({ type: 'SET_INSIGHTS_RANGE', range })}
            options={INSIGHT_RANGES}
            customSelected={state.insightsRange === 'custom'}
            customRange={state.insightsCustomRange}
            maximumDate="2026-09-27"
            onCustomRangeChange={(customRange) => dispatch({ type: 'SET_INSIGHTS_RANGE', range: 'custom', customRange })}
          />
          <InsightsOverallProgressHero
            score={insightsViewModel.overallProgress.score}
            status={insightsViewModel.overallProgress.status}
            currentWeight={insightsViewModel.overallProgress.currentWeight}
            targetWeight={insightsViewModel.overallProgress.targetWeight}
            dimensions={insightsViewModel.overallProgress.dimensions}
            note={insightsViewModel.overallProgress.note}
          />
          <InsightsTrendExplorer<Metric>
            metric={metric}
            metrics={TREND_METRICS}
            onMetricChange={setMetric}
            series={trendSeries}
            labels={insightsViewModel.trend.labels}
            summary={insightsViewModel.trend.summary}
            kpis={insightsViewModel.trend.kpis}
          />
          <GuideSection
            primaryTitle={insightsViewModel.guide.primaryTitle}
            primaryDetail={insightsViewModel.guide.primaryDetail}
            items={insightsViewModel.guide.items}
          />
        </>
      ) : (
        <>
          <SimulatorOutlookHero
            currentWeight={projectionViewModel.outlook.currentWeight}
            projectedWeight={projectionViewModel.outlook.projectedWeight}
            status={projectionViewModel.outlook.status}
            kpis={projectionViewModel.outlook.kpis.map((item) => ({
              label: item.label,
              value: item.value,
              icon: item.icon,
              color: resolveProjectionKpiToneColor(item.tone, theme),
            }))}
            onExport={() => dispatch({ type: 'SET_TOAST', message: 'Report ready' })}
          />
          <SectionCard
            title="Projected Weight"
            trailing={<CountPill tone="neutral">{state.simulator.horizonWeeks} weeks</CountPill>}
          >
            <ProjectionPathChart
              title="Weight projection"
              labels={projectionViewModel.projection.labels}
              summary={projectionViewModel.projection.summary}
              embedded
              series={projectionSeries}
            />
          </SectionCard>
          <ScenarioSummaryCard
            items={projectionViewModel.scenarioSummary}
            onEdit={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'edit-scenario' } })}
          />
          <SectionCard title="Advanced Influences" subtitle="Scenario assumptions">
            <SimulatorInfluenceGrid items={projectionViewModel.influences} />
          </SectionCard>
          <GuideSection
            primaryTitle={projectionViewModel.guide.primaryTitle}
            primaryDetail={projectionViewModel.guide.primaryDetail}
            items={projectionViewModel.guide.items}
          />
        </>
      )}
    </AuthenticatedScreenShell>
  );
}

function resolveProjectionToneColor(
  tone: PreviewProjectionTone,
  theme: ReturnType<typeof usePreviewTheme>,
) {
  if (tone === 'muted') return theme.colors.textMuted;
  if (tone === 'carbs') return theme.metrics.carbs;
  if (tone === 'info') return theme.status.info;
  return theme.accent.foreground;
}

function resolveProjectionKpiToneColor(
  tone: PreviewProjectionKpiTone,
  theme: ReturnType<typeof usePreviewTheme>,
) {
  if (tone === 'info') return theme.status.info;
  if (tone === 'calories') return theme.metrics.calories;
  return theme.accent.foreground;
}
