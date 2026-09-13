import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { buildProjectionChartPresentationModel, type ChartTone } from '@/lib/charts/chartPresentationModel';
import { NativeCartesianChart } from './NativeCartesianChart';
import { NativeChartCard } from './NativeChartCard';
import { resolveNativeChartTone } from './nativeChartPalette';

export function NativeProjectionChart({ chart, scenario }: { chart: any; scenario?: any }) {
  const model = useMemo(() => buildProjectionChartPresentationModel({ chart, scenario }), [chart, scenario]);
  const data = useMemo(() => {
    const points = Array.isArray(chart?.points) ? chart.points : [];
    const tickSet = new Set(model.xAxisTicks || []);
    return points.map((point: any) => ({
      ...point,
      week: Number(point?.week || 0),
      label: tickSet.has(Number(point?.week || 0)) ? formatAxisLabel(point?.week, model.xAxisMode, scenario?.startDate) : '',
      tooltipLabel: formatTooltipLabel(point?.week, model.xAxisMode, scenario?.startDate),
    }));
  }, [chart?.points, model.xAxisMode, model.xAxisTicks, scenario?.startDate]);

  if (!data.length) return null;
  const first = data[0];
  const latest = data[data.length - 1];

  return (
    <NativeChartCard
      title="Projection"
      value={`${Number(latest?.adaptiveWeight ?? latest?.realisticWeight ?? 0).toFixed(1)} kg projected`}
      subtitle="Baseline, sustainable and adaptive paths from the shared fitmacros projection engine."
      footerItems={[
        { key: 'start', label: 'Start Weight', value: formatWeight(first?.realisticWeight) },
        { key: 'target', label: 'Target Weight', value: formatWeight(first?.targetWeight) },
        { key: 'projected', label: 'Projected', value: formatWeight(latest?.adaptiveWeight ?? latest?.realisticWeight) },
      ]}
    >
      <NativeCartesianChart
        data={data}
        height={218}
        model={model}
        renderTooltip={(point) => <ProjectionTooltip point={point} />}
        getAccessibilityValue={(point) => buildProjectionAccessibility(point)}
      />
      <ProjectionLegend />
    </NativeChartCard>
  );
}

function ProjectionTooltip({ point }: { point: any }) {
  return (
    <View style={styles.tooltip}>
      <Text variant="caption" tone="muted">{String(point?.tooltipLabel || '')}</Text>
      <ProjectionTooltipRow label="Baseline" tone="baseline" value={formatWeight(point?.baselineWeight)} />
      <ProjectionTooltipRow label="Sustainable" tone="sustainable" value={formatWeight(point?.sustainableWeight)} />
      <ProjectionTooltipRow label="Adaptive" tone="adaptive" value={formatWeight(point?.adaptiveWeight)} />
    </View>
  );
}

function ProjectionTooltipRow({ label, tone, value }: { label: string; tone: ChartTone; value: string }) {
  const theme = useFitmacrosTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: resolveNativeChartTone(tone, theme) }]} />
      <Text variant="caption" tone="secondary" style={styles.rowLabel}>{label}</Text>
      <Text variant="caption">{value}</Text>
    </View>
  );
}

function ProjectionLegend() {
  return (
    <View style={styles.legend}>
      <ProjectionLegendItem label="Baseline" tone="baseline" />
      <ProjectionLegendItem label="Sustainable" tone="sustainable" />
      <ProjectionLegendItem label="Adaptive" tone="adaptive" />
      <ProjectionLegendItem label="Target" tone="target" />
    </View>
  );
}

function ProjectionLegendItem({ label, tone }: { label: string; tone: ChartTone }) {
  const theme = useFitmacrosTheme();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: resolveNativeChartTone(tone, theme) }]} />
      <Text variant="caption" tone="secondary">{label}</Text>
    </View>
  );
}

function buildProjectionAccessibility(point: any) {
  return [
    String(point?.tooltipLabel || ''),
    `Baseline ${formatWeight(point?.baselineWeight)}`,
    `Sustainable ${formatWeight(point?.sustainableWeight)}`,
    `Adaptive ${formatWeight(point?.adaptiveWeight)}`,
    `Target ${formatWeight(point?.targetWeight)}`,
  ].join('. ');
}

function formatWeight(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? `${numeric.toFixed(1)} kg` : '—';
}

function formatAxisLabel(weekValue: unknown, axisMode?: string, startDate?: string) {
  const week = Number(weekValue || 0);
  if (axisMode === 'date') return formatShortDate(addDaysToIsoDate(normalizeIsoDate(startDate), week * 7));
  return String(week);
}

function formatTooltipLabel(weekValue: unknown, axisMode?: string, startDate?: string) {
  const week = Number(weekValue || 0);
  if (axisMode === 'date') return formatLongDate(addDaysToIsoDate(normalizeIsoDate(startDate), week * 7));
  return week === 0 ? 'Now' : `Week ${week}`;
}

function normalizeIsoDate(value?: string) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Date().toISOString().slice(0, 10);
}

function addDaysToIsoDate(startDate: string, days: number) {
  const date = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return startDate;
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatShortDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function formatLongDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

const styles = StyleSheet.create({
  tooltip: { gap: spacingTokens.xs },
  row: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.xs },
  rowLabel: { flex: 1 },
  dot: { borderRadius: 999, height: 7, width: 7 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm },
  legendItem: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.xs },
});
