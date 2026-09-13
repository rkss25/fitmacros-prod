import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Card, Text } from '@/components/primitives';
import { macroColorTokens, motionTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { buildTodayProgressPresentationModel } from '@/lib/charts/chartPresentationModel';

const RING_SIZE = 86;
const STROKE_WIDTH = 8;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function NativeDailyProgressChart({ cards }: { cards: any[] }) {
  const metrics = useMemo(() => buildTodayProgressPresentationModel(cards), [cards]);
  return (
    <View accessibilityLabel="Today's calorie and macro progress" style={styles.grid}>
      {metrics.map((metric) => <ProgressRing key={metric.key} metric={metric} />)}
    </View>
  );
}

function ProgressRing({ metric }: { metric: ReturnType<typeof buildTodayProgressPresentationModel>[number] }) {
  const theme = useFitmacrosTheme();
  const progress = useSharedValue(0);
  const color = getMetricColor(metric.key);

  useEffect(() => {
    progress.value = withTiming(metric.progress, {
      duration: motionTokens.durationMs.deliberate,
      reduceMotion: ReduceMotion.System,
    });
  }, [metric.progress, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <Card
      accessible
      accessibilityLabel={`${metric.label}: ${formatMetricValue(metric.current, metric.unit)} of ${formatMetricValue(metric.target, metric.unit)}, ${metric.percent} percent`}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.max(0, Math.min(metric.percent, 100)), text: `${metric.percent}%` }}
      variant="subtle"
      style={styles.card}
    >
      <View style={styles.ringWrap}>
        <Svg height={RING_SIZE} width={RING_SIZE} accessible={false}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            fill="none"
            r={RADIUS}
            stroke={theme.colors.progressTrack}
            strokeWidth={STROKE_WIDTH}
          />
          <AnimatedCircle
            animatedProps={animatedProps}
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            fill="none"
            r={RADIUS}
            transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            stroke={color}
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeLinecap="round"
            strokeWidth={STROKE_WIDTH}
          />
        </Svg>
        <View pointerEvents="none" style={styles.ringLabel}>
          <Text variant="label">{metric.percent}%</Text>
        </View>
      </View>
      <Text variant="caption" tone="muted">{metric.label}</Text>
      <Text variant="label">{formatMetricValue(metric.current, metric.unit)}</Text>
      <Text variant="caption" tone="secondary">of {formatMetricValue(metric.target, metric.unit)}</Text>
    </Card>
  );
}

function getMetricColor(key: string) {
  switch (key) {
    case 'protein': return macroColorTokens.protein;
    case 'carbs': return macroColorTokens.carbs;
    case 'fat': return macroColorTokens.fat;
    case 'kcal':
    default: return macroColorTokens.kcal;
  }
}

function formatMetricValue(value: number, unit: string) {
  const rounded = Math.round(Number(value || 0));
  return unit === 'g' ? `${rounded}g` : `${rounded} ${unit || ''}`.trim();
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm },
  card: {
    alignItems: 'center',
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacingTokens.xs,
    minWidth: 138,
  },
  ringWrap: { alignItems: 'center', height: RING_SIZE, justifyContent: 'center', width: RING_SIZE },
  ringLabel: { alignItems: 'center', justifyContent: 'center', ...StyleSheet.absoluteFillObject },
});
