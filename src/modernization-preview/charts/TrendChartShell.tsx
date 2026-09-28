import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Circle as SkiaCircle, DashPathEffect, Path as SkiaPath } from '@shopify/react-native-skia';
import { CartesianChart, Line } from 'victory-native';

import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from '../components/PreviewText';

export type PreviewChartSeries = {
  key: string;
  label: string;
  color: string;
  values: number[];
  showPoints?: boolean;
  dashed?: boolean;
};

type PreparedDatum = {
  x: number;
  a: number;
  b: number;
  c: number;
  d: number;
};

const SERIES_KEYS = ['a', 'b', 'c', 'd'] as const;

export function TrendChartShell({
  title,
  labels,
  series,
  height = 170,
  summary,
  embedded = false,
  hideTitle = false,
  showYAxis = false,
  yAxisFormatter = (value) => `${Math.round(value)}`,
  legendMinHeight,
  fillRemaining = false,
}: {
  title: string;
  labels: string[];
  series: PreviewChartSeries[];
  height?: number;
  summary?: string;
  embedded?: boolean;
  hideTitle?: boolean;
  showYAxis?: boolean;
  yAxisFormatter?: (value: number) => string;
  legendMinHeight?: number;
  fillRemaining?: boolean;
}) {
  const theme = usePreviewTheme();
  const visibleSeries = series.slice(0, SERIES_KEYS.length);
  const data: PreparedDatum[] = labels.map((_, index) => ({
    x: index,
    a: visibleSeries[0]?.values[index] ?? 0,
    b: visibleSeries[1]?.values[index] ?? 0,
    c: visibleSeries[2]?.values[index] ?? 0,
    d: visibleSeries[3]?.values[index] ?? 0,
  }));
  const yKeys = SERIES_KEYS.slice(0, visibleSeries.length);
  const values = visibleSeries.flatMap((item) => item.values).filter((value) => Number.isFinite(value));
  const yMin = values.length ? Math.min(...values) : 0;
  const yMax = values.length ? Math.max(...values) : 100;
  const yMid = yMin + (yMax - yMin) / 2;
  return (
    <View
      accessibilityLabel={`${title}. ${summary || 'Chart visualization with textual legend below.'}`}
      style={[
        styles.shell,
        embedded && styles.embeddedShell,
        fillRemaining && styles.fillRemainingShell,
        { backgroundColor: embedded ? 'transparent' : theme.colors.surface, borderColor: embedded ? 'transparent' : theme.colors.border },
      ]}
    >
      {!hideTitle ? (
        <View style={styles.header}>
          <PreviewText variant="section" style={styles.chartTitle}>{title}</PreviewText>
          {summary ? <PreviewText variant="caption" tone="muted" style={styles.summary}>{summary}</PreviewText> : null}
        </View>
      ) : summary ? <PreviewText variant="caption" tone="muted" style={styles.summary}>{summary}</PreviewText> : null}

      <View style={styles.plotRow}>
        {showYAxis ? (
          <View style={[styles.yLabels, { height }]}>
            <PreviewText variant="caption" tone="muted" style={styles.yLabel}>{yAxisFormatter(yMax)}</PreviewText>
            <PreviewText variant="caption" tone="muted" style={styles.yLabel}>{yAxisFormatter(yMid)}</PreviewText>
            <PreviewText variant="caption" tone="muted" style={styles.yLabel}>{yAxisFormatter(yMin)}</PreviewText>
          </View>
        ) : null}
        <View style={[styles.chartColumn, showYAxis && styles.chartColumnWithYAxis]}>
          <View style={[styles.chartStage, { height }]}>
            <View pointerEvents="none" style={styles.gridOverlay}>
              {[0, 1, 2].map((line) => <View key={`h-${line}`} style={[styles.gridHorizontal, { top: `${line * 50}%`, backgroundColor: theme.colors.divider }]} />)}
              {[0, 1, 2, 3, 4, 5, 6].map((line) => <View key={`v-${line}`} style={[styles.gridVertical, { left: `${line * 16.66}%`, backgroundColor: theme.colors.divider }]} />)}
            </View>
            <CartesianChart
              data={data}
              xKey="x"
              yKeys={yKeys}
              padding={{ top: 8, bottom: 8, left: 5, right: 5 }}
              domainPadding={{ left: 5, right: 5, top: 8, bottom: 8 }}
            >
              {({ points }) => (
                <>
                  {visibleSeries.map((item, index) => {
                    const pointKey = SERIES_KEYS[index];
                    const seriesPoints = points[pointKey];
                    const dashedPath = item.dashed
                      ? seriesPoints
                        .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
                        .map((point, pointIndex) => `${pointIndex === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
                        .join(' ')
                      : '';
                    return (
                      <Fragment key={item.key}>
                        {item.dashed ? (
                          <SkiaPath path={dashedPath} color={item.color} style="stroke" strokeWidth={1.45}>
                            <DashPathEffect intervals={[6, 5]} />
                          </SkiaPath>
                        ) : (
                          <Line points={seriesPoints} color={item.color} strokeWidth={1.55} curveType="natural" />
                        )}
                        {item.showPoints ? seriesPoints.map((point, pointIndex) => (
                          <SkiaCircle key={`${item.key}-point-${pointIndex}`} cx={point.x} cy={point.y} r={2.8} color={item.color} />
                        )) : null}
                      </Fragment>
                    );
                  })}
                </>
              )}
            </CartesianChart>
          </View>
          <View style={styles.xLabels}>
            {labels.map((label, index) => (
              <PreviewText key={`${label}-${index}`} variant="caption" tone="muted" numberOfLines={1} style={styles.xLabel}>{label}</PreviewText>
            ))}
          </View>
        </View>
      </View>

      <View style={[styles.legend, fillRemaining && styles.legendFill, legendMinHeight ? { minHeight: legendMinHeight } : null]} accessibilityLabel={`${title} legend`}>
        {visibleSeries.map((item) => (
          <View key={item.key} style={styles.legendItem}>
            {item.dashed ? (
              <View style={styles.legendDashRow}>
                <View style={[styles.legendDash, { backgroundColor: item.color }]} />
                <View style={[styles.legendDash, { backgroundColor: item.color }]} />
                <View style={[styles.legendDash, { backgroundColor: item.color }]} />
              </View>
            ) : <View style={[styles.legendLine, { backgroundColor: item.color }]} />}
            <PreviewText variant="caption" style={styles.legendLabel}>{item.label}</PreviewText>
          </View>
        ))}
      </View>
    </View>
  );
}

export function ProjectionPathChart(props: Parameters<typeof TrendChartShell>[0]) {
  return <TrendChartShell {...props} />;
}

const styles = StyleSheet.create({
  shell: { borderWidth: 1, borderRadius: previewRadii.card, padding: previewSpacing.sm, gap: 6 },
  embeddedShell: { borderWidth: 0, borderRadius: 0, padding: 0 },
  fillRemainingShell: { flex: 1, minHeight: 0 },
  header: { gap: 1 },
  chartTitle: { fontSize: 13.5, lineHeight: 18 },
  summary: { fontSize: 9, lineHeight: 11.5 },
  plotRow: { flexDirection: 'row', alignItems: 'flex-start' },
  yLabels: { width: 34, justifyContent: 'space-between', paddingVertical: 1, paddingRight: 5 },
  yLabel: { textAlign: 'right', fontSize: 9, lineHeight: 11 },
  chartColumn: { flex: 1, minWidth: 0 },
  chartColumnWithYAxis: { marginLeft: 1 },
  chartStage: { position: 'relative', overflow: 'hidden' },
  gridOverlay: { ...StyleSheet.absoluteFillObject, left: 6, right: 6, top: 8, bottom: 8, opacity: 0.48 },
  gridHorizontal: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  gridVertical: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  xLabels: { flexDirection: 'row', justifyContent: 'space-between', gap: 2, paddingTop: 2 },
  xLabel: { flex: 1, textAlign: 'center', fontSize: 9.2, lineHeight: 11 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', alignContent: 'center', gap: 12, paddingTop: 2 },
  legendFill: { flex: 1, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendLine: { width: 16, height: 1.5, borderRadius: 1 },
  legendDashRow: { width: 17, flexDirection: 'row', justifyContent: 'space-between' },
  legendDash: { width: 4, height: 1.5, borderRadius: 1 },
  legendLabel: { fontSize: 9.5, lineHeight: 12 },
});
