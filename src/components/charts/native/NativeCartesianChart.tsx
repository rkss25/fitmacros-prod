import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LayoutChangeEvent, StyleSheet, Text as RNText, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { motionTokens, radiusTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import type {
  CartesianChartPresentationModel,
  ChartSeriesPresentation,
} from '@/lib/charts/chartPresentationModel';
import {
  buildLinePath,
  buildStackedAreaPath,
  createChartGeometry,
  getChartX,
  getChartY,
} from '@/lib/charts/nativeChartGeometry';
import { resolveNativeChartTone } from './nativeChartPalette';

const DEFAULT_HEIGHT = 190;
const DEFAULT_PADDING = Object.freeze({ top: 12, right: 12, bottom: 30, left: 38 });

export function NativeCartesianChart({
  data,
  model,
  height = DEFAULT_HEIGHT,
  renderTooltip,
  getAccessibilityValue,
}: {
  data: any[];
  model: CartesianChartPresentationModel;
  height?: number;
  renderTooltip?: (point: any, index: number) => ReactNode;
  getAccessibilityValue?: (point: any, index: number) => string;
}) {
  const theme = useFitmacrosTheme();
  const [width, setWidth] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selectedRef = useRef<number | null>(null);
  const crosshairX = useSharedValue(0);
  const crosshairOpacity = useSharedValue(0);
  const gestureSelectedIndex = useSharedValue(-1);
  const entranceOpacity = useSharedValue(0);
  const entranceY = useSharedValue<number>(motionTokens.distance.panel);
  const safeData = Array.isArray(data) ? data : [];
  const dataCount = safeData.length;
  const geometry = useMemo(() => createChartGeometry({
    width: Math.max(width, 1),
    height,
    padding: DEFAULT_PADDING,
    domain: model.domain,
  }), [height, model.domain, width]);

  useEffect(() => {
    cancelAnimation(entranceOpacity);
    cancelAnimation(entranceY);
    entranceOpacity.value = 0;
    entranceY.value = motionTokens.distance.panel;
    entranceOpacity.value = withTiming(1, {
      duration: motionTokens.durationMs.standard,
      reduceMotion: ReduceMotion.System,
    });
    entranceY.value = withTiming(0, {
      duration: motionTokens.durationMs.standard,
      reduceMotion: ReduceMotion.System,
    });
  }, [entranceOpacity, entranceY, model.id, safeData.length]);

  useEffect(() => {
    if (!safeData.length) {
      selectedRef.current = null;
      setSelectedIndex(null);
      crosshairOpacity.value = 0;
      gestureSelectedIndex.value = -1;
      return;
    }
    if (selectedRef.current !== null && selectedRef.current >= safeData.length) {
      selectedRef.current = safeData.length - 1;
      gestureSelectedIndex.value = safeData.length - 1;
      setSelectedIndex(safeData.length - 1);
    }
  }, [crosshairOpacity, gestureSelectedIndex, safeData.length]);

  useEffect(() => {
    if (selectedRef.current === null || width <= 0 || !dataCount) return;
    crosshairX.value = getChartX(selectedRef.current, dataCount, geometry);
  }, [crosshairX, dataCount, geometry, width]);

  const entranceStyle = useAnimatedStyle(() => ({
    opacity: entranceOpacity.value,
    transform: [{ translateY: entranceY.value }],
  }));
  const crosshairStyle = useAnimatedStyle(() => ({
    opacity: crosshairOpacity.value,
    transform: [{ translateX: crosshairX.value }],
  }));

  const commitSelectedIndex = useCallback((index: number) => {
    if (!dataCount) return;
    const nextIndex = Math.max(0, Math.min(dataCount - 1, index));
    if (selectedRef.current !== nextIndex) {
      selectedRef.current = nextIndex;
      setSelectedIndex(nextIndex);
    }
  }, [dataCount]);

  const selectIndex = useCallback((index: number) => {
    if (!dataCount) return;
    const nextIndex = Math.max(0, Math.min(dataCount - 1, index));
    gestureSelectedIndex.value = nextIndex;
    commitSelectedIndex(nextIndex);
    crosshairX.value = getChartX(nextIndex, dataCount, geometry);
    crosshairOpacity.value = withTiming(1, {
      duration: motionTokens.durationMs.fast,
      reduceMotion: ReduceMotion.System,
    });
  }, [commitSelectedIndex, crosshairOpacity, crosshairX, dataCount, geometry, gestureSelectedIndex]);

  const interactionGesture = useMemo(() => {
    const left = geometry.padding.left;
    const plotWidth = geometry.plotWidth;
    const enabled = dataCount > 0 && width > 0;

    const updateGestureSelection = (x: number) => {
      'worklet';
      if (!dataCount) return;
      const clampedX = Math.max(left, Math.min(x, left + plotWidth));
      const local = Math.max(0, Math.min(clampedX - left, plotWidth));
      const nextIndex = dataCount <= 1
        ? 0
        : Math.max(0, Math.min(
          dataCount - 1,
          Math.round((local / plotWidth) * (dataCount - 1)),
        ));

      crosshairX.value = clampedX;
      crosshairOpacity.value = 1;
      if (gestureSelectedIndex.value !== nextIndex) {
        gestureSelectedIndex.value = nextIndex;
        scheduleOnRN(commitSelectedIndex, nextIndex);
      }
    };

    const panGesture = Gesture.Pan()
      .enabled(enabled)
      .activeOffsetX([-8, 8])
      .failOffsetY([-14, 14])
      .onBegin((event) => {
        updateGestureSelection(event.x);
      })
      .onUpdate((event) => {
        updateGestureSelection(event.x);
      });

    const tapGesture = Gesture.Tap()
      .enabled(enabled)
      .onEnd((event, success) => {
        if (success) updateGestureSelection(event.x);
      });

    return Gesture.Simultaneous(panGesture, tapGesture);
  }, [
    commitSelectedIndex,
    crosshairOpacity,
    crosshairX,
    dataCount,
    geometry.padding.left,
    geometry.plotWidth,
    gestureSelectedIndex,
    width,
  ]);
  const selectedPoint = selectedIndex === null ? null : safeData[selectedIndex] || null;
  const accessibilityValue = selectedPoint && selectedIndex !== null
    ? getAccessibilityValue?.(selectedPoint, selectedIndex) || defaultAccessibilityValue(selectedPoint, selectedIndex)
    : model.accessibilitySummary;

  function onLayout(event: LayoutChangeEvent) {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== width) setWidth(nextWidth);
  }

  function onAccessibilityAction(event: any) {
    if (!safeData.length) return;
    const current = selectedRef.current ?? 0;
    if (event.nativeEvent.actionName === 'increment') selectIndex(Math.min(safeData.length - 1, current + 1));
    if (event.nativeEvent.actionName === 'decrement') selectIndex(Math.max(0, current - 1));
  }

  return (
    <Animated.View style={[styles.root, entranceStyle]}>
      <GestureDetector gesture={interactionGesture}>
        <View
          accessible
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          accessibilityHint="Swipe up or down to move between chart points. You can also drag across the chart."
          accessibilityLabel={model.accessibilitySummary}
          accessibilityRole="adjustable"
          accessibilityValue={{ text: accessibilityValue }}
          onAccessibilityAction={onAccessibilityAction}
          onLayout={onLayout}
          style={styles.chartFrame}
        >
          {width > 0 ? (
            <>
              <Svg height={height} width="100%" accessible={false}>
                {model.ticks.map((tick) => {
                  const y = getChartY(Number(tick), geometry);
                  return (
                    <Line
                      key={`grid-${tick}`}
                      x1={geometry.padding.left}
                      x2={geometry.padding.left + geometry.plotWidth}
                      y1={y}
                      y2={y}
                      stroke={theme.colors.divider}
                      strokeWidth={1}
                    />
                  );
                })}
                {model.ticks.map((tick) => (
                  <SvgText
                    key={`tick-label-${tick}`}
                    x={geometry.padding.left - 6}
                    y={getChartY(Number(tick), geometry) + 3}
                    fill={theme.colors.textMuted}
                    fontSize={9}
                    textAnchor="end"
                  >
                    {formatTick(tick)}
                  </SvgText>
                ))}
                {model.referenceLines.map((line, index) => {
                  const y = getChartY(line.value, geometry);
                  return (
                    <Line
                      key={`reference-${line.label || index}`}
                      x1={geometry.padding.left}
                      x2={geometry.padding.left + geometry.plotWidth}
                      y1={y}
                      y2={y}
                      stroke={resolveNativeChartTone(line.tone, theme)}
                      strokeDasharray={line.dashed ? '5 5' : undefined}
                      strokeOpacity={line.tone === 'muted' ? 0.5 : 0.8}
                      strokeWidth={1}
                    />
                  );
                })}
                {renderAreaSeries(model.series, safeData, geometry, theme)}
                {model.series.filter((series) => series.kind === 'line').map((series) => {
                  const path = buildLinePath(safeData, series.key, geometry);
                  if (!path) return null;
                  return (
                    <Path
                      key={`line-${series.key}`}
                      d={path}
                      fill="none"
                      stroke={resolveNativeChartTone(series.tone, theme)}
                      strokeDasharray={series.dashed ? '5 5' : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity={series.strokeOpacity ?? 1}
                      strokeWidth={series.strokeWidth ?? (series.dashed ? 1.2 : 2)}
                    />
                  );
                })}
                {safeData.map((point, index) => {
                  const label = String(point?.label || '');
                  if (!label) return null;
                  const x = getChartX(index, safeData.length, geometry);
                  const anchor = index === 0 ? 'start' : index === safeData.length - 1 ? 'end' : 'middle';
                  return (
                    <SvgText
                      key={`x-label-${point?.dayId || point?.week || index}`}
                      x={x}
                      y={height - 8}
                      fill={theme.colors.textMuted}
                      fontSize={9}
                      fontWeight="500"
                      textAnchor={anchor}
                    >
                      {label}
                    </SvgText>
                  );
                })}
                {selectedPoint && selectedIndex !== null ? model.series
                  .filter((series) => series.kind === 'line' && !series.dashed)
                  .map((series) => {
                    const value = selectedPoint?.[series.key];
                    if (value === null || value === undefined || !Number.isFinite(Number(value))) return null;
                    return (
                      <Circle
                        key={`selected-${series.key}`}
                        cx={getChartX(selectedIndex, safeData.length, geometry)}
                        cy={getChartY(Number(value), geometry)}
                        fill={theme.colors.surface}
                        stroke={resolveNativeChartTone(series.tone, theme)}
                        strokeWidth={2}
                        r={3.5}
                      />
                    );
                  }) : null}
              </Svg>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.crosshair,
                  {
                    backgroundColor: theme.colors.borderStrong,
                    height: geometry.plotHeight,
                    top: geometry.padding.top,
                  },
                  crosshairStyle,
                ]}
              />
            </>
          ) : null}
        </View>
      </GestureDetector>
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.tooltipRegion,
          {
            backgroundColor: theme.colors.surfaceSubtle,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {selectedPoint && selectedIndex !== null ? (
          renderTooltip?.(selectedPoint, selectedIndex) || (
            <DefaultTooltip point={selectedPoint} />
          )
        ) : (
          <DefaultTooltipPrompt />
        )}
      </View>
    </Animated.View>
  );
}

function renderAreaSeries(
  series: readonly ChartSeriesPresentation[],
  data: any[],
  geometry: ReturnType<typeof createChartGeometry>,
  theme: ReturnType<typeof useFitmacrosTheme>,
) {
  const areaSeries = series.filter((item) => item.kind === 'area');
  const previousKeys: string[] = [];
  return areaSeries.map((item) => {
    const path = buildStackedAreaPath(data, item.key, item.stack ? previousKeys : [], geometry);
    if (item.stack) previousKeys.push(item.key);
    if (!path) return null;
    return (
      <Path
        key={`area-${item.key}`}
        d={path}
        fill={resolveNativeChartTone(item.tone, theme)}
        fillOpacity={0.16}
        stroke={resolveNativeChartTone(item.tone, theme)}
        strokeOpacity={0.9}
        strokeWidth={1.25}
      />
    );
  });
}

function DefaultTooltip({ point }: { point: any }) {
  return <DefaultTooltipText text={String(point?.tooltipLabel || point?.label || 'Selected point')} />;
}

function DefaultTooltipPrompt() {
  return <DefaultTooltipText text="Tap or drag across the chart to inspect values." />;
}

function DefaultTooltipText({ text }: { text: string }) {
  const theme = useFitmacrosTheme();
  return (
    <View>
      <RNText style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{text}</RNText>
    </View>
  );
}

function defaultAccessibilityValue(point: any, index: number) {
  return String(point?.tooltipLabel || point?.label || `Point ${index + 1}`);
}

function formatTick(value: number) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '';
  if (Math.abs(numeric) >= 1000) return `${Math.round(numeric / 100) / 10}k`;
  if (Number.isInteger(numeric)) return String(numeric);
  return numeric.toFixed(1);
}

const styles = StyleSheet.create({
  root: { gap: spacingTokens.sm },
  chartFrame: { minHeight: DEFAULT_HEIGHT, overflow: 'hidden' },
  crosshair: {
    left: 0,
    position: 'absolute',
    width: 1,
  },
  tooltipRegion: {
    borderRadius: radiusTokens.md,
    borderWidth: 1,
    minHeight: 48,
    paddingHorizontal: spacingTokens.sm,
    paddingVertical: spacingTokens.sm,
  },
});
