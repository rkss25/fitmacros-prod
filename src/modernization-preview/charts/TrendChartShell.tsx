import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Circle as SkiaCircle } from '@shopify/react-native-skia';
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
}: {
  title: string;
  labels: string[];
  series: PreviewChartSeries[];
  height?: number;
  summary?: string;
  embedded?: boolean;
  hideTitle?: boolean;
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

  return (
    <View
      accessibilityLabel={`${title}. ${summary || 'Chart visualization with textual legend below.'}`}
      style={[
        styles.shell,
        embedded && styles.embeddedShell,
        { backgroundColor: embedded ? 'transparent' : theme.colors.surface, borderColor: embedded ? 'transparent' : theme.colors.border },
      ]}
    >
      {!hideTitle ? (
        <View style={styles.header}>
          <PreviewText variant="section" style={styles.chartTitle}>{title}</PreviewText>
          {summary ? <PreviewText variant="caption" tone="muted" style={styles.summary}>{summary}</PreviewText> : null}
        </View>
      ) : summary ? <PreviewText variant="caption" tone="muted" style={styles.summary}>{summary}</PreviewText> : null}
      <View style={[styles.chartStage, { height }]}>
        <View pointerEvents="none" style={styles.gridOverlay}>
          {[0, 1, 2, 3].map((line) => <View key={`h-${line}`} style={[styles.gridHorizontal, { top: `${18 + line * 23}%`, backgroundColor: theme.colors.divider }]} />)}
          {[0, 1, 2, 3, 4, 5, 6].map((line) => <View key={`v-${line}`} style={[styles.gridVertical, { left: `${line * 16.66}%`, backgroundColor: theme.colors.divider }]} />)}
        </View>
        <CartesianChart
          data={data}
          xKey="x"
          yKeys={yKeys}
          padding={{ top: 10, bottom: 8, left: 7, right: 7 }}
          domainPadding={{ left: 6, right: 6, top: 10, bottom: 10 }}
        >
          {({ points }) => (
            <>
              {visibleSeries.map((item, index) => {
                const pointKey = SERIES_KEYS[index];
                const seriesPoints = points[pointKey];
                return (
                  <Fragment key={item.key}>
                    <Line points={seriesPoints} color={item.color} strokeWidth={2.25} curveType="natural" />
                    {item.showPoints ? seriesPoints.map((point, pointIndex) => (
                      <SkiaCircle key={`${item.key}-point-${pointIndex}`} cx={point.x} cy={point.y} r={3.1} color={item.color} />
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
      <View style={styles.legend} accessibilityLabel={`${title} legend`}>
        {visibleSeries.map((item) => (
          <View key={item.key} style={styles.legendItem}>
            <View style={[styles.legendLine, { backgroundColor: item.color }]} />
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
  header: { gap: 1 },
  chartTitle: { fontSize: 13.5, lineHeight: 18 },
  summary: { fontSize: 9, lineHeight: 11.5 },
  chartStage: { position: 'relative', overflow: 'hidden' },
  gridOverlay: { ...StyleSheet.absoluteFillObject, left: 8, right: 8, top: 8, bottom: 8, opacity: 0.42 },
  gridHorizontal: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  gridVertical: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  xLabels: { flexDirection: 'row', justifyContent: 'space-between', gap: 2 },
  xLabel: { flex: 1, textAlign: 'center', fontSize: 8, lineHeight: 10 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingTop: 1 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendLine: { width: 14, height: 2.5, borderRadius: 2 },
  legendLabel: { fontSize: 8.8, lineHeight: 11 },
});
