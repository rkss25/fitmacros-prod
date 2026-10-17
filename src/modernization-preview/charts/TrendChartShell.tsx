import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Circle as SkiaCircle, DashPathEffect, Path as SkiaPath } from '@shopify/react-native-skia';
import { CartesianChart, Line } from 'victory-native';

import { previewTextPresets, previewRadii, previewSpacing  } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewMotion } from '../foundation/motion';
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
  yDomain,
  yTickCount = 3,
  transitionKey,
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
  yDomain?: readonly [number, number];
  yTickCount?: number;
  transitionKey?: string | number;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const targetSeries = series.slice(0, SERIES_KEYS.length);
  const seriesSignature = useMemo(
    () => targetSeries.map((item) => `${item.key}:${item.color}:${item.dashed ? 1 : 0}:${item.showPoints ? 1 : 0}:${item.values.join(',')}`).join('|'),
    [targetSeries],
  );
  const [visibleSeries, setVisibleSeries] = useState<PreviewChartSeries[]>(() => cloneSeries(targetSeries));
  const currentSeriesRef = useRef<PreviewChartSeries[]>(cloneSeries(targetSeries));
  const transitionRef = useRef<string | number | undefined>(transitionKey);

  useEffect(() => {
    const nextSeries = cloneSeries(targetSeries);
    const transitionChanged = transitionRef.current !== transitionKey;
    transitionRef.current = transitionKey;

    if (!transitionChanged || motion.reducedMotion || motion.deliberate <= 0) {
      currentSeriesRef.current = nextSeries;
      setVisibleSeries(nextSeries);
      return undefined;
    }

    const previousSeries = cloneSeries(currentSeriesRef.current);
    const duration = motion.deliberate;
    let frameHandle: number | ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    const startedAt = Date.now();
    const schedule = (callback: () => void) => {
      if (typeof globalThis.requestAnimationFrame === 'function') return globalThis.requestAnimationFrame(callback);
      return setTimeout(callback, 16);
    };
    const cancel = (handle: number | ReturnType<typeof setTimeout> | undefined) => {
      if (handle === undefined) return;
      if (typeof globalThis.cancelAnimationFrame === 'function' && typeof handle === 'number') globalThis.cancelAnimationFrame(handle);
      else clearTimeout(handle as ReturnType<typeof setTimeout>);
    };

    const tick = () => {
      if (cancelled) return;
      const raw = Math.min(1, (Date.now() - startedAt) / duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      const interpolated = interpolateSeries(previousSeries, nextSeries, eased);
      currentSeriesRef.current = interpolated;
      setVisibleSeries(interpolated);
      if (raw < 1) frameHandle = schedule(tick);
      else currentSeriesRef.current = nextSeries;
    };

    frameHandle = schedule(tick);
    return () => {
      cancelled = true;
      cancel(frameHandle);
    };
  }, [motion.deliberate, motion.reducedMotion, seriesSignature, transitionKey]);

  const data: PreparedDatum[] = labels.map((_, index) => ({
    x: index,
    a: visibleSeries[0]?.values[index] ?? 0,
    b: visibleSeries[1]?.values[index] ?? 0,
    c: visibleSeries[2]?.values[index] ?? 0,
    d: visibleSeries[3]?.values[index] ?? 0,
  }));
  const yKeys = SERIES_KEYS.slice(0, visibleSeries.length);
  const values = targetSeries.flatMap((item) => item.values).filter((value) => Number.isFinite(value));
  const naturalMin = values.length ? Math.min(...values) : 0;
  const naturalMax = values.length ? Math.max(...values) : 100;
  const resolvedYMin = Number.isFinite(yDomain?.[0]) ? Number(yDomain?.[0]) : naturalMin;
  const resolvedYMax = Number.isFinite(yDomain?.[1]) ? Number(yDomain?.[1]) : naturalMax;
  const yMin = resolvedYMin === resolvedYMax ? resolvedYMin - 1 : Math.min(resolvedYMin, resolvedYMax);
  const yMax = resolvedYMin === resolvedYMax ? resolvedYMax + 1 : Math.max(resolvedYMin, resolvedYMax);
  const tickCount = Math.max(2, Math.round(yTickCount));
  const yTicks = Array.from({ length: tickCount }, (_, index) => yMax - ((yMax - yMin) * index / (tickCount - 1)));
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
            {yTicks.map((tick, index) => (
              <PreviewText key={`y-${index}`} variant="caption" tone="muted" style={styles.yLabel}>{yAxisFormatter(tick)}</PreviewText>
            ))}
          </View>
        ) : null}
        <View style={[styles.chartColumn, showYAxis && styles.chartColumnWithYAxis]}>
          <View style={[styles.chartStage, { height }]}>
            <View style={[styles.gridOverlay, { pointerEvents: "none" }]}>
              {yTicks.map((_, line) => <View key={`h-${line}`} style={[styles.gridHorizontal, { top: `${(line / (yTicks.length - 1)) * 100}%`, backgroundColor: theme.colors.divider }]} />)}
              {[0, 1, 2, 3, 4, 5, 6].map((line) => <View key={`v-${line}`} style={[styles.gridVertical, { left: `${line * 16.66}%`, backgroundColor: theme.colors.divider }]} />)}
            </View>
            <CartesianChart
              data={data}
              xKey="x"
              yKeys={yKeys}
              padding={{ top: 8, bottom: 8, left: 5, right: 5 }}
              domain={{ y: [yMin, yMax] }}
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
                        {item.showPoints ? seriesPoints.filter((point) => typeof point.y === 'number' && Number.isFinite(point.y)).map((point, pointIndex) => (
                          <SkiaCircle key={`${item.key}-point-${pointIndex}`} cx={point.x} cy={point.y ?? 0} r={2.8} color={item.color} />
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

function cloneSeries(series: readonly PreviewChartSeries[]) {
  return series.map((item) => ({ ...item, values: [...item.values] }));
}

function interpolateSeries(previous: readonly PreviewChartSeries[], next: readonly PreviewChartSeries[], progress: number) {
  return next.map((item, seriesIndex) => {
    const previousValues = previous[seriesIndex]?.values || [];
    return {
      ...item,
      values: item.values.map((value, valueIndex) => {
        const from = Number.isFinite(previousValues[valueIndex]) ? previousValues[valueIndex] : value;
        return from + (value - from) * progress;
      }),
    };
  });
}

export function ProjectionPathChart(props: Parameters<typeof TrendChartShell>[0]) {
  return <TrendChartShell {...props} />;
}

const styles = StyleSheet.create({
  shell: { borderWidth: 1, borderRadius: previewRadii.card, padding: previewSpacing.sm, gap: 6 },
  embeddedShell: { borderWidth: 0, borderRadius: 0, padding: 0 },
  fillRemainingShell: { flex: 1, minHeight: 0 },
  header: { gap: 1 },
  chartTitle: { ...previewTextPresets.helper },
  summary: { ...previewTextPresets.micro },
  plotRow: { flexDirection: 'row', alignItems: 'flex-start' },
  yLabels: { width: 34, justifyContent: 'space-between', paddingVertical: 1, paddingRight: 5 },
  yLabel: { textAlign: 'right', ...previewTextPresets.micro },
  chartColumn: { flex: 1, minWidth: 0 },
  chartColumnWithYAxis: { marginLeft: 1 },
  chartStage: { position: 'relative', overflow: 'hidden' },
  gridOverlay: { ...StyleSheet.absoluteFill, left: 6, right: 6, top: 8, bottom: 8, opacity: 0.48 },
  gridHorizontal: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  gridVertical: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  xLabels: { flexDirection: 'row', justifyContent: 'space-between', gap: 2, paddingTop: 2 },
  xLabel: { flex: 1, textAlign: 'center', ...previewTextPresets.micro },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', alignContent: 'center', gap: 12, paddingTop: 2 },
  legendFill: { flex: 1, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendLine: { width: 16, height: 1.5, borderRadius: 1 },
  legendDashRow: { width: 17, flexDirection: 'row', justifyContent: 'space-between' },
  legendDash: { width: 4, height: 1.5, borderRadius: 1 },
  legendLabel: { ...previewTextPresets.micro },
});
