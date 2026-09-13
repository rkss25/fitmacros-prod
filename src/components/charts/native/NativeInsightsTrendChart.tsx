import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { buildInsightsChartPresentationModel, type ChartTone } from '@/lib/charts/chartPresentationModel';
import { NativeCartesianChart } from './NativeCartesianChart';
import { NativeChartCard } from './NativeChartCard';
import { resolveNativeChartTone } from './nativeChartPalette';

export function NativeInsightsTrendChart({ card }: { card: any }) {
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);
  const data = Array.isArray(card?.data) ? card.data : [];

  return (
    <NativeChartCard
      title={String(card?.title || 'Trend')}
      meta={String(card?.meta || '')}
      value={card?.value}
      subtitle={String(card?.subtitle || '')}
      footerItems={Array.isArray(card?.footerItems) ? card.footerItems : []}
    >
      <NativeCartesianChart
        data={data}
        model={model}
        renderTooltip={(point) => <InsightsPointTooltip card={card} point={point} />}
        getAccessibilityValue={(point) => buildInsightsPointAccessibility(card, point)}
      />
    </NativeChartCard>
  );
}

function InsightsPointTooltip({ card, point }: { card: any; point: any }) {
  const rows = buildInsightsTooltipRows(card, point);
  return (
    <View style={styles.tooltip}>
      <Text variant="caption" tone="muted">{String(point?.tooltipLabel || point?.dayId || '')}</Text>
      {rows.length ? rows.map((row) => <TooltipRow key={row.label} {...row} />) : (
        <Text variant="caption" tone="secondary">No data</Text>
      )}
    </View>
  );
}

function TooltipRow({ label, value, tone }: { label: string; value: string; tone?: ChartTone }) {
  const theme = useFitmacrosTheme();
  return (
    <View style={styles.tooltipRow}>
      {tone ? <View style={[styles.dot, { backgroundColor: resolveNativeChartTone(tone, theme) }]} /> : null}
      <Text variant="caption" tone="secondary" style={styles.tooltipLabel}>{label}</Text>
      <Text variant="caption">{value}</Text>
    </View>
  );
}

function buildInsightsTooltipRows(card: any, point: any) {
  const type = String(card?.chartType || '');
  const hasData = point?.hasData !== false;
  if (!hasData && type !== 'calorie-trend') return [];

  if (type === 'calorie-trend') {
    const rows = [{ label: 'Calories', value: `${Math.round(Number(point?.value || 0))} kcal`, tone: 'calories' as ChartTone }];
    if (Number(point?.target || 0) > 0) rows.push({ label: 'Target', value: `${Math.round(Number(point.target))} kcal`, tone: 'muted' });
    return rows;
  }
  if (type === 'macro-intake-trend') {
    return [
      { label: 'Protein', value: `${Math.round(Number(point?.protein || 0))}g`, tone: 'protein' as ChartTone },
      { label: 'Carbs', value: `${Math.round(Number(point?.carbs || 0))}g`, tone: 'carbs' as ChartTone },
      { label: 'Fat', value: `${Math.round(Number(point?.fat || 0))}g`, tone: 'fat' as ChartTone },
    ];
  }
  if (type === 'macro-split-trend') {
    const protein = Math.round(Number(point?.protein || 0));
    const carbs = Math.round(Number(point?.carbs || 0));
    const fat = Math.round(Number(point?.fat || 0));
    return [
      { label: 'Protein', value: `${protein} kcal`, tone: 'protein' as ChartTone },
      { label: 'Carbs', value: `${carbs} kcal`, tone: 'carbs' as ChartTone },
      { label: 'Fat', value: `${fat} kcal`, tone: 'fat' as ChartTone },
      { label: 'Total', value: `${protein + carbs + fat} kcal`, tone: 'muted' as ChartTone },
    ];
  }
  if (type === 'macro-adherence-trend') {
    return [
      { label: 'Protein', value: `${Math.round(Number(point?.protein || 0))}%`, tone: 'protein' as ChartTone },
      { label: 'Carbs', value: `${Math.round(Number(point?.carbs || 0))}%`, tone: 'carbs' as ChartTone },
      { label: 'Fat', value: `${Math.round(Number(point?.fat || 0))}%`, tone: 'fat' as ChartTone },
    ];
  }
  if (type === 'consistency-adherence-trend') {
    return [
      { label: 'Consistency', value: `${Math.round(Number(point?.consistency || 0))}%`, tone: 'consistency' as ChartTone },
      { label: 'Adherence', value: `${Math.round(Number(point?.adherence || 0))}%`, tone: 'adherence' as ChartTone },
    ];
  }
  const balance = point?.balance;
  const projected = point?.projectedKg;
  return [
    { label: 'Balance', value: balance === null || balance === undefined ? 'No data' : `${signed(Math.round(Number(balance)))} kcal`, tone: 'calories' as ChartTone },
    { label: 'Projected', value: projected === null || projected === undefined ? '—' : `${signed(Number(projected).toFixed(1))} kg/wk`, tone: 'accent' as ChartTone },
    { label: 'Intake / TDEE', value: `${Math.round(Number(point?.intake || 0))} / ${Math.round(Number(point?.burn || 0))} kcal`, tone: 'muted' as ChartTone },
  ];
}

function buildInsightsPointAccessibility(card: any, point: any) {
  const rows = buildInsightsTooltipRows(card, point);
  return [
    String(point?.tooltipLabel || point?.dayId || ''),
    ...rows.map((row) => `${row.label} ${row.value}`),
  ].filter(Boolean).join('. ');
}

function signed(value: number | string) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return String(value);
  return numeric > 0 ? `+${value}` : String(value);
}

const styles = StyleSheet.create({
  tooltip: { gap: spacingTokens.xs },
  tooltipRow: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.xs },
  tooltipLabel: { flex: 1 },
  dot: { borderRadius: 999, height: 7, width: 7 },
});
