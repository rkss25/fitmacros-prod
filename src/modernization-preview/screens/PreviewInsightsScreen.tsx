import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewInsightsMode, PreviewRangeSelection } from '../state/types';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SegmentedControl, RangeSelector } from '../components/Controls';
import { SectionCard } from '../components/Cards';
import { Button } from '../components/Button';
import { PreviewText } from '../components/PreviewText';
import { GuideSection } from '../components/Expandable';
import { ProjectionPathChart, type PreviewChartSeries } from '../charts/TrendChartShell';
import { InsightsOverallProgressHero, InsightsTrendExplorer } from '../components/Analytics';
import { ScenarioSummaryCard, SimulatorOutlookHero } from '../components/Simulator';


type InsightRange = PreviewRangeSelection;
type Metric = 'Calories' | 'Protein' | 'Carbs' | 'Fat' | 'Weight';

const INSIGHT_RANGES = ['1W', '1M', '3M', '6M', '1Y'].map((value) => ({ value: value as InsightRange, label: value }));
const TREND_METRICS = ['Calories', 'Protein', 'Carbs', 'Fat', 'Weight'].map((value) => ({ value: value as Metric, label: value }));

const TREND_VALUES: Record<Metric, { actual: number[]; target: number[]; unit: string }> = {
  Calories: { actual: [2380, 2210, 2240, 2050, 1860, 1810, 1842], target: [2000, 2000, 2000, 2000, 2000, 2000, 2000], unit: 'kcal' },
  Protein: { actual: [128, 145, 137, 152, 148, 141, 142], target: [150, 150, 150, 150, 150, 150, 150], unit: 'g' },
  Carbs: { actual: [226, 211, 219, 204, 198, 210, 206], target: [220, 220, 220, 220, 220, 220, 220], unit: 'g' },
  Fat: { actual: [67, 72, 66, 69, 62, 64, 65], target: [70, 70, 70, 70, 70, 70, 70], unit: 'g' },
  Weight: { actual: [79.4, 79.1, 78.9, 78.6, 78.4, 78.3, 78.2], target: [72, 72, 72, 72, 72, 72, 72], unit: 'kg' },
};

export default function PreviewInsightsScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [metric, setMetric] = useState<Metric>('Calories');
  const mode = state.insightsMode;

  const trendSeries = useMemo<PreviewChartSeries[]>(() => {
    const color = metric === 'Calories' ? theme.metrics.calories : metric === 'Protein' ? theme.metrics.protein : metric === 'Carbs' ? theme.metrics.carbs : metric === 'Fat' ? theme.metrics.fats : theme.accent.foreground;
    const values = TREND_VALUES[metric];
    return [
      { key: 'actual', label: `Actual ${metric.toLowerCase()}`, color, showPoints: true, values: values.actual },
      { key: 'target', label: `Target ${metric.toLowerCase()}`, color: theme.colors.textMuted, values: values.target },
    ];
  }, [metric, theme]);

  const trendKpis = useMemo(() => {
    const values = TREND_VALUES[metric];
    if (metric === 'Weight') return [
      { label: 'Current', value: `${values.actual.at(-1)?.toFixed(1)} kg` },
      { label: 'This period', value: '−1.2 kg' },
      { label: 'Avg. rate', value: '−0.3 kg/wk' },
    ];
    const average = values.actual.reduce((sum, value) => sum + value, 0) / values.actual.length;
    const target = values.target[0];
    const difference = average - target;
    const format = (value: number) => metric === 'Calories' ? `${Math.round(value).toLocaleString()} kcal` : `${Math.round(value)} g`;
    return [
      { label: 'Daily avg.', value: format(average) },
      { label: 'Target', value: format(target) },
      { label: 'Avg. difference', value: `${difference >= 0 ? '+' : '−'}${format(Math.abs(difference))}` },
    ];
  }, [metric]);

  const scenarioSummary = [
    { label: 'Calories', value: `${state.simulator.calories} kcal` },
    { label: 'Protein', value: `${state.simulator.proteinG} g` },
    { label: 'Carbs', value: `${state.simulator.carbsG} g` },
    { label: 'Fat', value: `${state.simulator.fatG} g` },
    { label: 'Activity', value: titleCase(state.simulator.activityLevel) },
    { label: 'Horizon', value: `${state.simulator.horizonWeeks} weeks` },
  ];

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
          <RangeSelector<InsightRange> accessibilityLabel="Insights range" value={state.insightsRange} onChange={(range) => dispatch({ type: 'SET_INSIGHTS_RANGE', range })} options={INSIGHT_RANGES} customSelected={state.insightsRange === 'custom'} onCalendar={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'date-range', context: 'insights' } })} />
          <InsightsOverallProgressHero
            score={84}
            status="On track"
            currentWeight={`${state.profile.currentWeightKg.toFixed(1)} kg`}
            targetWeight={`${state.profile.targetWeightKg.toFixed(1)} kg`}
            dimensions={[
              { label: 'Completeness', score: 90, detail: '28 / 30 days logged' },
              { label: 'Consistency', score: 87, detail: 'Based on logged days' },
              { label: 'Adherence', score: 82, detail: 'On-target days' },
            ]}
            note="You're making good progress with your nutrition and activity."
          />
          <InsightsTrendExplorer<Metric>
            metric={metric}
            metrics={TREND_METRICS}
            onMetricChange={setMetric}
            series={trendSeries}
            labels={['Aug 26', 'Sep 2', 'Sep 9', 'Sep 16', 'Sep 23', 'Sep 27', 'Sep 30']}
            summary="Actual vs Target"
            kpis={trendKpis}
          />
          <GuideSection primaryTitle="You're making good progress!" primaryDetail="Your recent data shows steady progress toward your nutrition and weight goals." items={['Your logging coverage is strong enough to reveal useful patterns.', 'Your calorie intake has stayed close to target on most logged days.', 'Keep aiming for steady adherence rather than perfect days.']} />
        </>
      ) : !state.premium ? (
        <SectionCard title="Simulator is a Premium feature" icon={<previewIcons.premium size={19} color={theme.accent.foreground} />}>
          <PreviewText variant="detail" tone="muted">Explore what-if scenarios, compare projected weight paths, and export a simulation report with Premium.</PreviewText>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 160 }}><PreviewText variant="label">14-day free trial</PreviewText><PreviewText variant="caption" tone="muted">Review Premium without changing production billing.</PreviewText></View>
            <View><PreviewText variant="label">$4.99/mo</PreviewText><PreviewText variant="caption" tone="muted">or $39.99/year</PreviewText></View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}><Button fullWidth onPress={() => dispatch({ type: 'NAVIGATE', route: 'premium' })}>Go Premium</Button></View>
            <Button variant="secondary" onPress={() => dispatch({ type: 'SET_SCENARIO', scenario: 'premium-trial' })}>Preview Premium</Button>
          </View>
        </SectionCard>
      ) : (
        <>
          <SimulatorOutlookHero
            currentWeight={`${state.simulator.currentWeightKg.toFixed(1)} kg`}
            projectedWeight="75.6 kg"
            status="Likely to reach goal"
            kpis={[
              { label: 'Avg. weekly change', value: '−0.22 kg', icon: 'activity', color: theme.accent.foreground },
              { label: 'Estimated time to goal', value: `${state.simulator.horizonWeeks} weeks`, icon: 'calendar', color: theme.status.info },
              { label: 'Avg. daily calories', value: `${state.simulator.calories.toLocaleString()} kcal`, icon: 'calories', color: theme.metrics.calories },
            ]}
            onExport={() => dispatch({ type: 'SET_TOAST', message: 'PDF report ready.', tone: 'success' })}
          />
          <SectionCard title="Projected Weight" trailing={<View style={[styles.horizonPill, { backgroundColor: theme.colors.surfaceSoft }]}><PreviewText variant="caption">{state.simulator.horizonWeeks} weeks⌄</PreviewText></View>}>
            <ProjectionPathChart
              title="Weight projection"
              labels={['0', '2', '4', '6', '8', '10', '12']}
              summary="Weeks"
              embedded
              series={[
                { key: 'baseline', label: 'Baseline', color: theme.colors.textMuted, values: [78.2, 78.0, 77.8, 77.5, 77.2, 76.9, 76.7] },
                { key: 'sustainable', label: 'Sustainable', color: theme.metrics.carbs, values: [78.2, 77.7, 77.2, 76.7, 76.3, 76.0, 75.8] },
                { key: 'adaptive', label: 'Adaptive', color: theme.status.info, values: [78.2, 77.5, 76.8, 76.2, 75.8, 75.7, 75.6] },
                { key: 'target', label: 'Target', color: theme.accent.foreground, values: [75.0, 75.0, 75.0, 75.0, 75.0, 75.0, 75.0] },
              ]}
            />
          </SectionCard>
          <ScenarioSummaryCard items={scenarioSummary} onEdit={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'edit-scenario' } })} />
          <SectionCard title="Advanced Influences" subtitle="Scenario assumptions">
            <View style={styles.influenceGrid}>
              <Influence label="Execution" value={`${Math.round(state.simulator.execution * 100)}%`} icon="activity" />
              <Influence label="Calorie bias" value={formatBias(state.simulator.calorieBias)} icon="calories" />
              <Influence label="Activity bias" value={formatBias(state.simulator.activityBias)} icon="activity" />
              <Influence label="Protein bias" value={formatBias(state.simulator.proteinBias)} icon="protein" />
              <Influence label="Recovery" value={recoveryLabel(state.simulator.recoveryQuality)} icon="status" />
            </View>
          </SectionCard>
          <GuideSection primaryTitle="You're likely to reach your goal" primaryDetail="This scenario remains reachable if the assumptions are followed consistently." items={['Maintain consistency and adjust based on observed progress.', 'Use the projected paths as guidance rather than guaranteed outcomes.', 'This simulation does not change your saved targets.']} />
        </>
      )}
    </AuthenticatedScreenShell>
  );
}

function Influence({ label, value, icon }: { label: string; value: string; icon: keyof typeof previewIcons }) {
  const theme = usePreviewTheme();
  const Icon = previewIcons[icon];
  return (
    <View style={styles.influenceItem}>
      <View style={[styles.influenceIcon, { backgroundColor: theme.accent.surface }]}><Icon size={15} color={theme.accent.foreground} /></View>
      <View><PreviewText variant="label">{value}</PreviewText><PreviewText variant="caption" tone="muted">{label}</PreviewText></View>
    </View>
  );
}

function formatBias(value: number) { return value === 0 ? '0%' : `${value > 0 ? '+' : ''}${Math.round(value * 100)}%`; }
function recoveryLabel(value: number) { return value >= 0.85 ? 'Normal' : value >= 0.65 ? 'Moderate' : 'Low'; }
function titleCase(value: string) { return value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }

const styles = StyleSheet.create({
  horizonPill: { borderRadius: previewRadii.pill, paddingHorizontal: 9, paddingVertical: 5 },
  influenceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  influenceItem: { minWidth: 108, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7 },
  influenceIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
