import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import type { PreviewTodayPeriod } from '../foundation/todayScenes';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewWeightCheckIn } from '../state/types';
import { PreviewText } from './PreviewText';

export type TodayHeroPage = 'nutrients' | 'weight';

export function TodaySceneHeader({
  period,
  page,
  dateLabel,
}: {
  period: PreviewTodayPeriod;
  page: TodayHeroPage;
  dateLabel: string;
}) {
  const foreground = period === 'evening' ? '#FFFFFF' : '#14252B';
  const muted = period === 'evening' ? 'rgba(255,255,255,0.80)' : 'rgba(20,37,43,0.72)';
  const greeting = period === 'morning' ? 'Good morning' : period === 'afternoon' ? 'Good afternoon' : 'Good evening';
  const helper = page === 'weight'
    ? 'Your latest weight looks good.'
    : period === 'evening'
      ? 'Reflect, refuel, and finish strong.'
      : "Let's keep your momentum going.";

  return (
    <View style={styles.sceneHeader}>
      <PreviewText variant="title" style={[styles.greeting, { color: foreground }]}>{greeting}</PreviewText>
      <PreviewText variant="caption" style={[styles.dateLabel, { color: muted }]}>{dateLabel}</PreviewText>
      <PreviewText variant="caption" style={[styles.greetingHelper, { color: muted }]}>{helper}</PreviewText>
    </View>
  );
}

export function TodayHeroCarousel({
  calories,
  protein,
  carbs,
  fats,
  targets,
  weightCheckIns,
  targetWeightKg,
  todayDate,
  onPageChange,
}: {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  targets: { calories: number; proteinG: number; carbsG: number; fatG: number };
  weightCheckIns: PreviewWeightCheckIn[];
  targetWeightKg: number;
  todayDate: string;
  onPageChange?: (page: TodayHeroPage) => void;
}) {
  const [page, setPage] = useState<TodayHeroPage>('nutrients');
  const [pageWidth, setPageWidth] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const theme = usePreviewTheme();

  const setActivePage = (nextPage: TodayHeroPage, scroll = false) => {
    setPage(nextPage);
    onPageChange?.(nextPage);
    if (scroll && pageWidth > 0) {
      scrollRef.current?.scrollTo({ x: nextPage === 'weight' ? pageWidth : 0, animated: true });
    }
  };

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!pageWidth) return;
    const nextPage: TodayHeroPage = event.nativeEvent.contentOffset.x >= pageWidth / 2 ? 'weight' : 'nutrients';
    if (nextPage !== page) setActivePage(nextPage);
  };

  return (
    <View
      style={styles.carousel}
      onLayout={(event) => setPageWidth(Math.max(1, Math.round(event.nativeEvent.layout.width)))}
    >
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        contentContainerStyle={styles.carouselContent}
      >
        <View style={[styles.heroPage, { width: pageWidth || 1 }]}>
          <NutritionTodayHero
            calories={calories}
            protein={protein}
            carbs={carbs}
            fats={fats}
            targets={targets}
          />
        </View>
        <View style={[styles.heroPage, { width: pageWidth || 1 }]}>
          <WeightTodayHero
            weightCheckIns={weightCheckIns}
            targetWeightKg={targetWeightKg}
            todayDate={todayDate}
          />
        </View>
      </ScrollView>

      <View style={styles.pageDots} accessibilityLabel="Today hero carousel">
        {(['nutrients', 'weight'] as const).map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityLabel={`Show ${item === 'nutrients' ? 'Nutrients' : 'Weight'} hero`}
            accessibilityState={{ selected: page === item }}
            hitSlop={8}
            onPress={() => setActivePage(item, true)}
            style={styles.dotTapTarget}
          >
            <View
              style={[
                styles.pageDot,
                { backgroundColor: page === item ? '#FFFFFF' : 'rgba(255,255,255,0.38)' },
                page === item && theme.shadows.subtle,
              ]}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function NutritionTodayHero({
  calories,
  protein,
  carbs,
  fats,
  targets,
}: {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  targets: { calories: number; proteinG: number; carbsG: number; fatG: number };
}) {
  const theme = usePreviewTheme();
  const Eaten = previewIcons.eaten;
  const Burned = previewIcons.burned;
  const burned = 888;
  const remaining = Math.max(0, targets.calories - calories + burned);
  const calorieProgress = targets.calories > 0 ? Math.min(1, Math.max(0, calories / targets.calories)) : 0;
  const macroItems = [
    { label: 'Protein', value: protein, target: targets.proteinG, color: theme.metrics.protein },
    { label: 'Carbs', value: carbs, target: targets.carbsG, color: theme.metrics.carbs },
    { label: 'Fats', value: fats, target: targets.fatG, color: theme.metrics.fats },
  ];

  return (
    <View style={styles.nutritionHero}>
      <View style={styles.energyRow}>
        <SceneRing
          size={136}
          progress={calorieProgress}
          color={theme.metrics.calories}
          primary={remaining.toLocaleString()}
          secondary="kcal left"
          centerFill={theme.mode === 'dark' ? 'rgba(7, 20, 29, 0.48)' : 'rgba(255, 255, 255, 0.58)'}
          primaryColor={theme.mode === 'dark' ? '#FFFFFF' : '#152129'}
          secondaryColor={theme.mode === 'dark' ? 'rgba(255,255,255,0.78)' : 'rgba(21,33,41,0.70)'}
        />
        <View style={styles.energySideStack}>
          <EnergySide icon={<Eaten size={20} color={theme.metrics.eaten} />} value={calories} label="eaten" />
          <EnergySide icon={<Burned size={20} color={theme.metrics.burned} />} value={burned} label="burned" />
        </View>
      </View>

      <View style={styles.macroRow}>
        {macroItems.map((metric) => (
          <View key={metric.label} style={styles.macroCell}>
            <SceneRing
              size={72}
              strokeWidth={6}
              progress={metric.target ? metric.value / metric.target : 0}
              color={metric.color}
              primary={`${Math.round(metric.value)}`}
              secondary={`/ ${metric.target} g`}
              centerFill="rgba(7, 22, 30, 0.34)"
              primaryColor="#FFFFFF"
              secondaryColor="rgba(255,255,255,0.72)"
            />
            <PreviewText variant="caption" style={styles.macroLabel}>{metric.label}</PreviewText>
          </View>
        ))}
      </View>
    </View>
  );
}

function EnergySide({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <View style={styles.energySide}>
      {icon}
      <View>
        <PreviewText variant="section" style={styles.energySideValue}>{value.toLocaleString()}</PreviewText>
        <PreviewText variant="caption" style={styles.energySideLabel}>{label}</PreviewText>
      </View>
    </View>
  );
}

function WeightTodayHero({
  weightCheckIns,
  targetWeightKg,
  todayDate,
}: {
  weightCheckIns: PreviewWeightCheckIn[];
  targetWeightKg: number;
  todayDate: string;
}) {
  const theme = usePreviewTheme();
  const sorted = useMemo(
    () => [...weightCheckIns].sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [weightCheckIns],
  );
  const starting = sorted[0];
  const latest = sorted[sorted.length - 1];
  const startWeight = starting?.weightKg ?? targetWeightKg;
  const latestWeight = latest?.weightKg ?? startWeight;
  const totalDistance = Math.abs(startWeight - targetWeightKg);
  const direction = targetWeightKg >= startWeight ? 1 : -1;
  const completedDistance = Math.max(0, (latestWeight - startWeight) * direction);
  const progress = totalDistance > 0 ? Math.min(1, completedDistance / totalDistance) : 1;
  const change = latestWeight - startWeight;
  const startingDate = starting?.timestamp.slice(0, 10) || todayDate;
  const startDateLabel = new Date(`${startingDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const latestDate = latest?.timestamp.slice(0, 10) || todayDate;
  const lastCheckInLabel = latestDate === todayDate
    ? 'Today'
    : new Date(`${latestDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

  return (
    <View style={styles.weightHero}>
      <SceneRing
        size={136}
        progress={progress}
        color={theme.accent.foreground}
        primary={latest ? latestWeight.toFixed(1) : '—'}
        secondary="kg"
        centerFill={theme.mode === 'dark' ? 'rgba(7, 20, 29, 0.48)' : 'rgba(255, 255, 255, 0.58)'}
        primaryColor={theme.mode === 'dark' ? '#FFFFFF' : '#152129'}
        secondaryColor={theme.mode === 'dark' ? 'rgba(255,255,255,0.78)' : 'rgba(21,33,41,0.70)'}
      />

      <View style={styles.lastCheckInRow}>
        <PreviewText variant="caption" style={styles.lastCheckInText}>Last check-in · {lastCheckInLabel}</PreviewText>
        {latest && starting ? (
          <PreviewText variant="caption" style={styles.weightChangeText}>
            {change <= 0 ? '↓' : '↑'} {Math.abs(change).toFixed(1)} kg from start
          </PreviewText>
        ) : null}
      </View>

      <WeightJourney
        start={startWeight}
        current={latestWeight}
        goal={targetWeightKg}
        progress={progress}
        accent={theme.accent.foreground}
        startLabel={startDateLabel}
        currentLabel={lastCheckInLabel}
      />
    </View>
  );
}

function WeightJourney({ start, current, goal, progress, accent, startLabel, currentLabel }: { start: number; current: number; goal: number; progress: number; accent: string; startLabel: string; currentLabel: string }) {
  const width = 300;
  const height = 54;
  const startX = 18;
  const endX = width - 18;
  const currentX = startX + (endX - startX) * Math.max(0.08, Math.min(0.92, progress));
  const curve = `M ${startX} 30 C 92 16 122 42 ${currentX} 28 C ${currentX + 38} 18 232 18 ${endX} 20`;
  return (
    <View style={styles.journeyWrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Path d={curve} fill="none" stroke="rgba(255,255,255,0.54)" strokeWidth={2.2} strokeLinecap="round" />
        <Path d={`M ${startX} 30 C 92 16 122 42 ${currentX} 28`} fill="none" stroke={accent} strokeWidth={2.8} strokeLinecap="round" />
        <Circle cx={startX} cy={30} r={4.5} fill="#FFFFFF" stroke={accent} strokeWidth={2} />
        <Circle cx={currentX} cy={28} r={5.5} fill={accent} stroke="#FFFFFF" strokeWidth={2} />
        <Circle cx={endX} cy={20} r={4.5} fill="#FFFFFF" stroke={accent} strokeWidth={2} />
      </Svg>
      <View style={styles.journeyLabels}>
        <JourneyLabel value={`${start.toFixed(1)} kg`} label={`Start · ${startLabel}`} align="left" />
        <JourneyLabel value={`${current.toFixed(1)} kg`} label={`Check-in · ${currentLabel}`} align="center" />
        <JourneyLabel value={`${goal.toFixed(1)} kg`} label="Goal" align="right" />
      </View>
    </View>
  );
}

function JourneyLabel({ value, label, align }: { value: string; label: string; align: 'left' | 'center' | 'right' }) {
  return (
    <View style={[styles.journeyLabel, align === 'center' && styles.journeyCenter, align === 'right' && styles.journeyRight]}>
      <PreviewText variant="caption" style={styles.journeyValue}>{value}</PreviewText>
      <PreviewText variant="caption" style={styles.journeyCaption}>{label}</PreviewText>
    </View>
  );
}

function SceneRing({
  size,
  progress,
  color,
  primary,
  secondary,
  centerFill,
  primaryColor,
  secondaryColor,
  strokeWidth = 8,
}: {
  size: number;
  progress: number;
  color: string;
  primary: string;
  secondary: string;
  centerFill: string;
  primaryColor: string;
  secondaryColor: string;
  strokeWidth?: number;
}) {
  const stroke = strokeWidth;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const compact = size < 100;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius - stroke * 0.8} fill={centerFill} />
        <Circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={stroke} />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference * clamped} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.ringCopy}>
        <PreviewText variant="hero" style={[styles.ringPrimary, compact && styles.ringPrimaryCompact, { color: primaryColor }]}>{primary}</PreviewText>
        <PreviewText variant="caption" style={[styles.ringSecondary, compact && styles.ringSecondaryCompact, { color: secondaryColor }]}>{secondary}</PreviewText>
      </View>
    </View>
  );
}

const sceneTextShadow = {
  textShadowColor: 'rgba(0,0,0,0.34)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 3,
} as const;

const styles = StyleSheet.create({
  sceneHeader: { paddingHorizontal: 6, paddingTop: 4, gap: 1 },
  greeting: { fontSize: 23, lineHeight: 28, letterSpacing: -0.35 },
  dateLabel: { fontSize: 11.5, lineHeight: 15, fontWeight: '700' },
  greetingHelper: { fontSize: 11.5, lineHeight: 16, fontWeight: '500' },
  carousel: { width: '100%', minHeight: 326 },
  carouselContent: { alignItems: 'stretch' },
  heroPage: { minHeight: 300, justifyContent: 'center', paddingHorizontal: previewSpacing.xs },
  nutritionHero: { minHeight: 282, justifyContent: 'center', gap: 16, paddingTop: 2 },
  energyRow: { minHeight: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  energySideStack: { minWidth: 90, gap: 14 },
  energySide: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  energySideValue: { color: '#FFFFFF', fontSize: 21, lineHeight: 23, fontWeight: '800', ...sceneTextShadow },
  energySideLabel: { color: 'rgba(255,255,255,0.82)', fontSize: 10.5, lineHeight: 13, ...sceneTextShadow },
  macroRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around', gap: 8 },
  macroCell: { flex: 1, alignItems: 'center', gap: 4 },
  macroLabel: { color: '#FFFFFF', fontSize: 11.5, lineHeight: 14, fontWeight: '700', ...sceneTextShadow },
  pageDots: { position: 'absolute', left: 0, right: 0, bottom: 0, minHeight: 28, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 1 },
  dotTapTarget: { width: 20, height: 24, alignItems: 'center', justifyContent: 'center' },
  pageDot: { width: 7, height: 7, borderRadius: previewRadii.pill },
  ringCopy: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  ringPrimary: { fontSize: 27, lineHeight: 30, fontWeight: '800', letterSpacing: -0.6 },
  ringPrimaryCompact: { fontSize: 17, lineHeight: 19, letterSpacing: -0.25 },
  ringSecondary: { fontSize: 10.5, lineHeight: 14, fontWeight: '600' },
  ringSecondaryCompact: { fontSize: 8.5, lineHeight: 10.5 },
  weightHero: { minHeight: 282, alignItems: 'center', justifyContent: 'center', gap: 7, paddingTop: 2 },
  lastCheckInRow: { minHeight: 34, alignItems: 'center', justifyContent: 'center', gap: 0 },
  lastCheckInText: { color: '#FFFFFF', fontSize: 11.5, lineHeight: 15, fontWeight: '700', ...sceneTextShadow },
  weightChangeText: { color: 'rgba(255,255,255,0.78)', fontSize: 10, lineHeight: 13, ...sceneTextShadow },
  journeyWrap: { width: '100%', maxWidth: 380, alignSelf: 'center' },
  journeyLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8, paddingHorizontal: 4 },
  journeyLabel: { width: '33%', alignItems: 'flex-start' },
  journeyCenter: { alignItems: 'center' },
  journeyRight: { alignItems: 'flex-end' },
  journeyValue: { color: '#FFFFFF', fontSize: 11.5, lineHeight: 14, fontWeight: '800', ...sceneTextShadow },
  journeyCaption: { color: 'rgba(255,255,255,0.76)', fontSize: 9.5, lineHeight: 12, ...sceneTextShadow },
});
