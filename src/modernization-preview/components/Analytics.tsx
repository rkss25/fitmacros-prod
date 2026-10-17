import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { previewTextPresets, previewRadii, previewSpacing  } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { usePreviewMotion } from '../foundation/motion';
import { TrendChartShell, type PreviewChartSeries } from '../charts/TrendChartShell';
import { HeroCard, SectionCard } from './Cards';
import { RangeSelector, SegmentedControl } from './Controls';
import { PreviewText } from './PreviewText';
import { MaterialFill } from './MaterialFill';
import { MaterialRingGraphic } from './MaterialRing';

type NutritionMotionValues = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

function useAnimatedNutritionValues(values: NutritionMotionValues) {
  const motion = usePreviewMotion();
  const [displayValues, setDisplayValues] = useState(values);
  const displayRef = useRef(values);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    const from = displayRef.current;
    const target = values;
    const unchanged = from.calories === target.calories
      && from.protein === target.protein
      && from.carbs === target.carbs
      && from.fats === target.fats;

    if (motion.reducedMotion || unchanged) {
      displayRef.current = target;
      setDisplayValues(target);
      return undefined;
    }

    const startedAt = Date.now();
    const duration = Math.max(1, motion.standard);

    const tick = () => {
      const elapsed = Math.min(1, (Date.now() - startedAt) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const next = {
        calories: from.calories + (target.calories - from.calories) * eased,
        protein: from.protein + (target.protein - from.protein) * eased,
        carbs: from.carbs + (target.carbs - from.carbs) * eased,
        fats: from.fats + (target.fats - from.fats) * eased,
      };
      displayRef.current = next;
      setDisplayValues(next);

      if (elapsed < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [motion.reducedMotion, motion.standard, values.calories, values.carbs, values.fats, values.protein]);

  return displayValues;
}

export function MetricRing({
  label,
  value,
  color,
  size = 68,
  suffix = '%',
  displayValue,
  subValue,
  labelInside = false,
  strokeWidth,
  trackColor,
}: {
  label: string;
  value: number;
  color: string;
  size?: number;
  suffix?: string;
  displayValue?: string;
  subValue?: string;
  labelInside?: boolean;
  strokeWidth?: number;
  trackColor?: string;
}) {
  const theme = usePreviewTheme();
  const stroke = strokeWidth ?? Math.max(5, Math.round(size * 0.085));
  const progress = Math.max(0, Math.min(1, value / 100));
  return (
    <View accessibilityLabel={`${label} ${displayValue || `${Math.round(value)}${suffix}`}`} style={styles.metricRingWrap}>
      <View style={{ width: size, height: size }}>
        <MaterialRingGraphic
          size={size}
          stroke={stroke}
          progress={progress}
          color={color}
          trackColor={trackColor || theme.colors.divider}
        />
        <View style={styles.metricRingValue}>
          <PreviewText variant="label" style={[styles.ringPrimary, size >= 110 && styles.ringPrimaryLarge]}>{displayValue || `${Math.round(value)}${suffix}`}</PreviewText>
          {subValue ? <PreviewText variant="caption" tone="muted" style={styles.ringSub}>{subValue}</PreviewText> : null}
          {labelInside ? <PreviewText variant="caption" tone="muted" style={styles.ringSub}>{label}</PreviewText> : null}
        </View>
      </View>
      {!labelInside ? <PreviewText variant="caption" style={styles.ringLabel}>{label}</PreviewText> : null}
    </View>
  );
}

export function NutritionSummaryHero({
  calories,
  protein,
  carbs,
  fats,
  targets,
  burned = 888,
}: {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  targets: { calories: number; proteinG: number; carbsG: number; fatG: number };
  burned?: number;
}) {
  const theme = usePreviewTheme();
  const { width } = usePreviewViewport().layout;
  const isWide = width >= 720;
  const calorieRingSize = isWide ? 146 : width < 360 ? 104 : width < 400 ? 116 : 128;
  const Eaten = previewIcons.eaten;
  const Burned = previewIcons.burned;
  const animated = useAnimatedNutritionValues({ calories, protein, carbs, fats });
  const remaining = Math.max(0, targets.calories - animated.calories + burned);
  const calorieProgress = targets.calories > 0 ? Math.min(100, Math.max(0, (animated.calories / targets.calories) * 100)) : 0;
  const macroRings = [
    {
      label: 'Protein',
      value: animated.protein,
      target: targets.proteinG,
      color: theme.metrics.protein,
      track: theme.metricPresentation.proteinTrack,
      icon: previewIcons.protein,
    },
    {
      label: 'Carbs',
      value: animated.carbs,
      target: targets.carbsG,
      color: theme.metrics.carbs,
      track: theme.metricPresentation.carbsTrack,
      icon: previewIcons.carbs,
    },
    {
      label: 'Fats',
      value: animated.fats,
      target: targets.fatG,
      color: theme.metrics.fats,
      track: theme.metricPresentation.fatsTrack,
      icon: previewIcons.fats,
    },
  ];

  return (
    <HeroCard geometry="home" style={[styles.nutritionHero, isWide && styles.nutritionHeroWide]}>
      <View style={[styles.calorieTriptych, isWide && styles.calorieTriptychWide]}>
        <EnergyHeroMetric
          Icon={Eaten}
          value={animated.calories}
          label="kcal eaten"
          color={theme.metrics.eaten}
          surface={theme.metricPresentation.eatenSurface}
          wide={isWide}
        />

        <View style={styles.remainingRingCell}>
          <MetricRing
            label="kcal left"
            value={calorieProgress}
            displayValue={Math.round(remaining).toLocaleString()}
            suffix=""
            color={theme.metrics.calories}
            trackColor={theme.metricPresentation.caloriesTrack}
            size={calorieRingSize}
            strokeWidth={isWide ? 11 : 10}
            labelInside
          />
        </View>

        <EnergyHeroMetric
          Icon={Burned}
          value={burned}
          label="kcal burned"
          color={theme.metrics.burned}
          surface={theme.metricPresentation.burnedSurface}
          wide={isWide}
        />
      </View>

      <View style={styles.macroRingRow}>
        {macroRings.map((metric) => (
          <MacroHeroMetric
            key={metric.label}
            label={metric.label}
            value={metric.value}
            target={metric.target}
            color={metric.color}
            trackColor={metric.track}
            Icon={metric.icon}
            wide={isWide}
          />
        ))}
      </View>
    </HeroCard>
  );
}

function EnergyHeroMetric({
  Icon,
  value,
  label,
  color,
  surface,
  wide,
}: {
  Icon: typeof previewIcons.eaten;
  value: number;
  label: string;
  color: string;
  surface: string;
  wide: boolean;
}) {
  return (
    <View style={styles.energyMetricSide}>
      <View style={[styles.energyIcon, { backgroundColor: surface }]}>
        <Icon size={wide ? 21 : 19} color={color} />
      </View>
      <PreviewText variant="label" style={[styles.energyValue, wide && styles.energyValueWide]}>{Math.round(value).toLocaleString()}</PreviewText>
      <PreviewText variant="caption" tone="muted" style={styles.energyHelper}>{label}</PreviewText>
    </View>
  );
}

function MacroHeroMetric({
  label,
  value,
  target,
  color,
  trackColor,
  Icon,
  wide,
}: {
  label: string;
  value: number;
  target: number;
  color: string;
  trackColor: string;
  Icon: typeof previewIcons.protein;
  wide: boolean;
}) {
  const size = wide ? 82 : 72;
  const stroke = wide ? 7.5 : 7;
  const progress = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;

  return (
    <View accessibilityLabel={`${label} ${Math.round(value)} of ${target} grams`} style={styles.macroMetric}>
      <View style={{ width: size, height: size }}>
        <MaterialRingGraphic
          size={size}
          stroke={stroke}
          progress={progress}
          color={color}
          trackColor={trackColor}
        />
        <View style={styles.macroIconCenter}><Icon size={wide ? 23 : 20} color={color} /></View>
      </View>
      <View style={styles.macroValueLine}>
        <PreviewText variant="label" style={styles.macroCurrent}>{Math.round(value)}</PreviewText>
        <PreviewText variant="caption" tone="muted" style={styles.macroTarget}> / {target} g</PreviewText>
      </View>
      <PreviewText variant="caption" style={styles.macroLabel}>{label}</PreviewText>
    </View>
  );
}

export function WeightSummaryHero({
  startingWeightKg,
  currentWeightKg,
  targetWeightKg,
  lastCheckInLabel,
}: {
  startingWeightKg: number;
  currentWeightKg: number;
  targetWeightKg: number;
  lastCheckInLabel: string;
}) {
  const theme = usePreviewTheme();
  const { width } = usePreviewViewport().layout;
  const isWide = width >= 720;
  const totalDistance = Math.abs(targetWeightKg - startingWeightKg);
  const direction = targetWeightKg >= startingWeightKg ? 1 : -1;
  const completedDistance = Math.max(0, (currentWeightKg - startingWeightKg) * direction);
  const progress = totalDistance > 0 ? Math.min(1, completedDistance / totalDistance) : 1;
  const currentPercent = Math.max(0, Math.min(100, progress * 100));

  return (
    <HeroCard geometry="home" style={[styles.weightSummaryHero, isWide && styles.weightSummaryHeroWide]}>
      <View style={styles.weightRingArea}>
        <MetricRing
          label="kg"
          value={currentPercent}
          displayValue={currentWeightKg.toFixed(1)}
          suffix=""
          color={theme.accent.foreground}
          size={isWide ? 142 : 124}
          strokeWidth={isWide ? 10 : 9}
          labelInside
        />
        <PreviewText variant="caption" tone="muted" style={styles.lastCheckIn}>Last check-in: {lastCheckInLabel}</PreviewText>
      </View>

      <View style={styles.weightJourney}>
        <View style={[styles.weightTrack, { backgroundColor: theme.colors.surfaceSecondary }]}>
          <View style={[styles.weightTrackFill, { width: `${currentPercent}%` }]}>
            <MaterialFill color={theme.accent.base} />
          </View>
          <View style={[styles.weightMarker, { borderColor: theme.colors.surfaceHero, left: `${currentPercent}%` }]}>
            <MaterialFill color={theme.accent.base} />
          </View>
        </View>
        <View style={styles.weightJourneyLabels}>
          <WeightJourneyLabel label="Start" value={`${startingWeightKg.toFixed(1)} kg`} align="left" />
          <WeightJourneyLabel label="Last check-in" value={`${currentWeightKg.toFixed(1)} kg`} align="center" />
          <WeightJourneyLabel label="Goal" value={`${targetWeightKg.toFixed(1)} kg`} align="right" />
        </View>
      </View>
    </HeroCard>
  );
}

function WeightJourneyLabel({ label, value, align }: { label: string; value: string; align: 'left' | 'center' | 'right' }) {
  return (
    <View style={[styles.weightJourneyLabel, align === 'center' && styles.weightJourneyCenter, align === 'right' && styles.weightJourneyRight]}>
      <PreviewText variant="label" style={styles.weightJourneyValue}>{value}</PreviewText>
      <PreviewText variant="caption" tone="muted" style={styles.weightJourneyCaption}>{label}</PreviewText>
    </View>
  );
}

export function MetricBar({
  label,
  value,
  target,
  color,
  icon,
  valueLabel,
  targetLabel,
}: {
  label: string;
  value: number;
  target: number;
  color: string;
  icon?: ReactNode;
  valueLabel?: string;
  targetLabel?: string;
}) {
  const theme = usePreviewTheme();
  const progress = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;
  return (
    <View style={styles.metricBarStack} accessibilityLabel={`${label}: ${valueLabel || value} of ${targetLabel || target}`}>
      <View style={styles.metricBarHeader}>
        <View style={styles.metricBarLabel}>{icon}<PreviewText variant="caption" style={styles.metricBarLabelText}>{label}</PreviewText></View>
        <PreviewText variant="label" style={styles.metricBarValue}>{valueLabel || value}</PreviewText>
        <PreviewText variant="caption" tone="muted" style={styles.metricBarTarget}>of {targetLabel || target}</PreviewText>
        <PreviewText variant="caption" style={styles.metricBarPercent}>{Math.round(progress * 100)}%</PreviewText>
      </View>
      <View style={[styles.metricBarTrack, { backgroundColor: theme.colors.surfaceSecondary }]}>
        <View style={[styles.metricBarFill, { width: `${progress * 100}%` }]}>
          <MaterialFill color={color} />
        </View>
      </View>
    </View>
  );
}

export type HistorySummaryMetric = {
  label: string;
  value: number;
  target: number;
  unit: string;
  color: string;
  icon?: ReactNode;
};

export function HistorySummaryHero({
  rangeLabel,
  mode,
  onModeChange,
  metrics,
}: {
  rangeLabel: string;
  mode: 'total' | 'average';
  onModeChange: (mode: 'total' | 'average') => void;
  metrics: ReadonlyArray<HistorySummaryMetric>;
}) {
  return (
    <HeroCard>
      {metrics.map((metric) => (
        <MetricBar
          key={metric.label}
          label={metric.label}
          value={metric.value}
          target={metric.target}
          color={metric.color}
          icon={metric.icon}
          valueLabel={`${Math.round(metric.value).toLocaleString()} ${metric.unit}`}
          targetLabel={`${Math.round(metric.target).toLocaleString()} ${metric.unit}`}
        />
      ))}
      <SegmentedControl<'total' | 'average'>
        accessibilityLabel={`${rangeLabel} nutrition summary mode`}
        value={mode}
        onChange={onModeChange}
        compact
        options={[{ value: 'total', label: 'Total' }, { value: 'average', label: 'Average' }]}
      />
    </HeroCard>
  );
}

export type InsightsProgressDimension = { label: string; score: number; detail?: string };

function polarToCartesian(center: number, radius: number, angleDegrees: number) {
  const angle = (angleDegrees - 90) * Math.PI / 180;
  return { x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) };
}

function describeArc(center: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(center, radius, endAngle);
  const end = polarToCartesian(center, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function OverallScoreGauge({ score }: { score: number }) {
  const theme = usePreviewTheme();
  const size = 118;
  const center = size / 2;
  const radius = 46;
  const start = -120;
  const sweep = 240;
  const clamped = Math.max(0, Math.min(100, score));
  const end = start + sweep;
  const progressEnd = start + sweep * (clamped / 100);
  return (
    <View style={styles.scoreGauge} accessibilityLabel={`Overall progress score ${Math.round(score)} out of 100`}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Path d={describeArc(center, radius, start, end)} fill="none" stroke={theme.colors.divider} strokeWidth={9} strokeLinecap="round" />
          <Path d={describeArc(center, radius, start, progressEnd)} fill="none" stroke={theme.accent.foreground} strokeWidth={9} strokeLinecap="round" />
        </Svg>
        <View style={styles.scoreGaugeCopy}>
          <PreviewText variant="hero" style={styles.scoreNumber}>{Math.round(score)}</PreviewText>
          <PreviewText variant="caption" tone="muted" style={styles.scoreSub}>/100</PreviewText>
          <PreviewText variant="caption" tone="muted" style={styles.scoreSub}>Overall score</PreviewText>
        </View>
      </View>
    </View>
  );
}

export function InsightsOverallProgressHero({
  score,
  status,
  currentWeight,
  targetWeight,
  dimensions,
  note,
}: {
  score: number;
  status: string;
  currentWeight: string;
  targetWeight: string;
  dimensions: ReadonlyArray<InsightsProgressDimension>;
  note?: string;
}) {
  const theme = usePreviewTheme();
  const StatusIcon = previewIcons.status;
  const Weight = previewIcons.weight;
  return (
    <HeroCard style={styles.progressHero}>
      <PreviewText variant="caption" tone="muted" style={styles.eyebrow}>OVERALL PROGRESS</PreviewText>
      <View style={styles.progressTop}>
        <OverallScoreGauge score={score} />
        <View style={styles.progressContext}>
          <View style={[styles.progressStatus, { backgroundColor: theme.colors.surfaceNeutral }]}>
            <View style={styles.progressStatusTitle}>
              <StatusIcon size={16} color={theme.accent.foreground} />
              <PreviewText variant="label" style={[styles.progressStatusLabel, { color: theme.accent.foreground }]}>{status}</PreviewText>
            </View>
            {note ? <PreviewText variant="caption" tone="muted" style={styles.progressStatusNote}>{note}</PreviewText> : null}
          </View>
          <View style={[styles.weightContext, { borderColor: theme.colors.divider }]}>
            <Weight size={17} color={theme.accent.foreground} />
            <View style={styles.weightPair}>
              <View style={styles.weightValueBlock}>
                <PreviewText variant="label" style={styles.weightValue}>{currentWeight}</PreviewText>
                <PreviewText variant="caption" tone="muted" style={styles.weightCaption}>Current weight</PreviewText>
              </View>
              <PreviewText variant="section" tone="muted" style={styles.weightArrow}>→</PreviewText>
              <View style={styles.weightValueBlock}>
                <PreviewText variant="label" style={styles.weightValue}>{targetWeight}</PreviewText>
                <PreviewText variant="caption" tone="muted" style={styles.weightCaption}>Target weight</PreviewText>
              </View>
            </View>
          </View>
        </View>
      </View>
      <View style={[styles.heroDivider, { backgroundColor: theme.colors.divider }]} />
      <View style={styles.ringRow}>
        {dimensions.map((dimension) => (
          <View key={dimension.label} style={styles.dimensionItem}>
            <MetricRing label={dimension.label} value={dimension.score} color={theme.accent.foreground} size={64} strokeWidth={6} />
            {dimension.detail ? <PreviewText variant="caption" tone="muted" style={styles.dimensionDetail}>{dimension.detail}</PreviewText> : null}
          </View>
        ))}
      </View>
    </HeroCard>
  );
}

export type TrendKpi = { label: string; value: string };

export function InsightsTrendExplorer<Metric extends string>({
  metric,
  metrics,
  onMetricChange,
  series,
  labels,
  summary,
  kpis,
}: {
  metric: Metric;
  metrics: ReadonlyArray<{ value: Metric; label: string }>;
  onMetricChange: (metric: Metric) => void;
  series: PreviewChartSeries[];
  labels: string[];
  summary: string;
  kpis: ReadonlyArray<TrendKpi>;
}) {
  return (
    <SectionCard title="Trends" style={styles.trendCard}>
      <RangeSelector<Metric> accessibilityLabel="Trend metric" value={metric} onChange={onMetricChange} options={metrics} />
      <TrendChartShell title={`${metric} trend`} labels={labels} summary={summary} series={series} embedded height={145} hideTitle />
      <View style={styles.kpiFooter}>
        {kpis.map((item, index) => (
          <View key={item.label} style={[styles.kpi, index > 0 ? styles.kpiDivider : null]}>
            <PreviewText variant="label" style={styles.kpiValue}>{item.value}</PreviewText>
            <PreviewText variant="caption" tone="muted" style={styles.kpiLabel}>{item.label}</PreviewText>
          </View>
        ))}
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  metricRingWrap: { flex: 1, minWidth: 58, alignItems: 'center', gap: 3 },
  metricRingValue: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  ringPrimary: { ...previewTextPresets.ringValue, fontWeight: '700' },
  ringPrimaryLarge: { ...previewTextPresets.scoreValue, fontWeight: '700' },
  ringSub: { ...previewTextPresets.micro },
  ringLabel: { textAlign: 'center', ...previewTextPresets.small, fontWeight: '600' },
  metricBarStack: { gap: 6, paddingVertical: 5 },
  metricBarHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metricBarLabel: { width: 86, flexDirection: 'row', alignItems: 'center', gap: 4 },
  metricBarLabelText: { ...previewTextPresets.caption },
  metricBarValue: { flex: 1, ...previewTextPresets.control },
  metricBarTarget: { minWidth: 86, textAlign: 'right', ...previewTextPresets.fine },
  metricBarPercent: { width: 34, textAlign: 'right', fontWeight: '700', fontSize: previewTextPresets.fine.fontSize },
  metricBarTrack: { height: 7, marginLeft: 91, marginRight: 38, borderRadius: previewRadii.pill, overflow: 'hidden' },
  metricBarFill: { height: '100%', borderRadius: previewRadii.pill, overflow: 'hidden', position: 'relative' },
  progressHero: { gap: 10 },
  eyebrow: { ...previewTextPresets.fine, letterSpacing: 0.45, fontWeight: '700' },
  progressTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  scoreGauge: { flexShrink: 0, alignItems: 'center' },
  scoreGaugeCopy: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingTop: 8 },
  scoreNumber: { ...previewTextPresets.scoreValue },
  scoreSub: { ...previewTextPresets.micro },
  progressContext: { flex: 1, gap: 6, minWidth: 160 },
  progressStatus: { borderRadius: 12, padding: 11, gap: 4 },
  progressStatusTitle: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  progressStatusLabel: { ...previewTextPresets.context },
  progressStatusNote: { ...previewTextPresets.fine },
  weightContext: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 },
  weightPair: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  weightValueBlock: { minWidth: 58 },
  weightValue: { ...previewTextPresets.context },
  weightCaption: { ...previewTextPresets.micro },
  weightArrow: { fontSize: previewTextPresets.control.fontSize },
  heroDivider: { height: StyleSheet.hairlineWidth },
  ringRow: { flexDirection: 'row', justifyContent: 'space-around', gap: 4 },
  dimensionItem: { flex: 1, alignItems: 'center', gap: 1, minWidth: 72 },
  dimensionDetail: { textAlign: 'center', ...previewTextPresets.micro },
  trendCard: { gap: 10 },
  kpiFooter: { flexDirection: 'row', gap: 0, paddingTop: 2 },
  kpi: { flex: 1, minWidth: 72, alignItems: 'center', gap: 1, paddingHorizontal: 5 },
  kpiDivider: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: 'rgba(120,128,123,0.28)' },
  kpiValue: { ...previewTextPresets.control },
  kpiLabel: { ...previewTextPresets.micro },

  weightSummaryHero: { justifyContent: 'space-between', gap: 14, paddingVertical: 18 },
  weightSummaryHeroWide: { paddingVertical: 24, paddingHorizontal: 28 },
  weightRingArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  lastCheckIn: { marginTop: 4, ...previewTextPresets.small, fontWeight: '600' },
  weightJourney: { gap: 8, paddingHorizontal: 8, paddingBottom: 2 },
  weightTrack: { height: 6, borderRadius: previewRadii.pill, position: 'relative', overflow: 'visible' },
  weightTrackFill: { height: '100%', borderRadius: previewRadii.pill, overflow: 'hidden', position: 'relative' },
  weightMarker: { position: 'absolute', top: -5, width: 16, height: 16, marginLeft: -8, borderRadius: 8, borderWidth: 3, overflow: 'hidden' },
  weightJourneyLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  weightJourneyLabel: { width: '33.33%', alignItems: 'flex-start', gap: 0 },
  weightJourneyCenter: { alignItems: 'center' },
  weightJourneyRight: { alignItems: 'flex-end' },
  weightJourneyValue: { ...previewTextPresets.caption, fontWeight: '700' },
  weightJourneyCaption: { ...previewTextPresets.micro },
  nutritionHero: { gap: 8, paddingHorizontal: 18, paddingBottom: 14 },
  nutritionHeroWide: { gap: 12, paddingVertical: 22, paddingHorizontal: 28 },
  calorieTriptych: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, flex: 1 },
  calorieTriptychWide: { paddingHorizontal: 18 },
  remainingRingCell: { flex: 1.32, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
  energyMetricSide: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 1 },
  energyIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
  energyValue: { ...previewTextPresets.metricValue, fontWeight: '700', textAlign: 'center' },
  energyValueWide: { ...previewTextPresets.metricValueWide },
  energyHelper: { ...previewTextPresets.fine, textAlign: 'center' },
  macroRingRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around', gap: 8 },
  macroMetric: { flex: 1, minWidth: 0, alignItems: 'center', gap: 1 },
  macroIconCenter: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  macroValueLine: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', marginTop: 1 },
  macroCurrent: { ...previewTextPresets.context, fontWeight: '700' },
  macroTarget: { ...previewTextPresets.fine },
  macroLabel: { ...previewTextPresets.small, fontWeight: '500', textAlign: 'center' },
});
