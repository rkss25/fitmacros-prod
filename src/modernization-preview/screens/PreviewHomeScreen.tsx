import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SegmentedControl, DateNavigator, RangeSelector } from '../components/Controls';
import { HeroCard } from '../components/Cards';
import { PreviewText } from '../components/PreviewText';
import { ExpandableSection, GuideSection } from '../components/Expandable';
import { FoodEntryRow, WeightEntryRow } from '../components/DomainRows';
import { RecordList } from '../components/Records';
import { Button, CircularActionButton } from '../components/Button';
import { NutritionSummaryHero } from '../components/Analytics';
import { TrendChartShell } from '../charts/TrendChartShell';
import type { DateRangeValue } from '../components/DatePickerLauncher';
import type { PreviewWeightCheckIn } from '../state/types';

type HomeMode = 'nutrients' | 'weight';
type QuickRange = '1W' | '1M' | '3M' | '6M' | '1Y';
type WeightRange = QuickRange | 'custom';

const TODAY = '2026-09-27';
const DEFAULT_CUSTOM_WEIGHT_RANGE: DateRangeValue = { start: '2026-08-29', end: TODAY };

export default function PreviewHomeScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [mode, setMode] = useState<HomeMode>('nutrients');
  const [range, setRange] = useState<WeightRange>('1M');
  const [customWeightRange, setCustomWeightRange] = useState<DateRangeValue>(DEFAULT_CUSTOM_WEIGHT_RANGE);
  const todayLogs = state.foodLogs
    .filter((item) => item.timestamp.startsWith(state.homeDate))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const totals = useMemo(() => todayLogs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 }), [todayLogs]);

  const filteredWeights = useMemo(
    () => filterWeightsForRange(state.weightCheckIns, range, customWeightRange),
    [state.weightCheckIns, range, customWeightRange],
  );
  const sortedAllWeights = useMemo(
    () => [...state.weightCheckIns].sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [state.weightCheckIns],
  );
  const previousWeightById = useMemo(() => {
    const map = new Map<string, number | undefined>();
    sortedAllWeights.forEach((item, index) => map.set(item.id, sortedAllWeights[index - 1]?.weightKg));
    return map;
  }, [sortedAllWeights]);


  const Delete = previewIcons.delete;
  const Remove = previewIcons.remove;
  const FoodLogIcon = previewIcons.mealLog;
  const Scale = previewIcons.weight;

  return (
    <AuthenticatedScreenShell activeRoute="home">
      <SegmentedControl<HomeMode>
        accessibilityLabel="Home mode"
        value={mode}
        onChange={setMode}
        options={[{ value: 'nutrients', label: 'Nutrients' }, { value: 'weight', label: 'Weight' }]}
      />

      <View style={styles.modeContent}>
      {mode === 'nutrients' ? (
        <>
          <DateNavigator
            label={formatHomeDate(state.homeDate)}
            selectedDate={state.homeDate}
            maximumDate={TODAY}
            canGoNext={state.homeDate !== TODAY}
            onPrevious={() => dispatch({ type: 'SET_HOME_DATE', date: shiftDate(state.homeDate, -1) })}
            onNext={() => dispatch({ type: 'SET_HOME_DATE', date: shiftDate(state.homeDate, 1) > TODAY ? TODAY : shiftDate(state.homeDate, 1) })}
            onDateChange={(date) => dispatch({ type: 'SET_HOME_DATE', date })}
          />
          <NutritionSummaryHero calories={totals.calories} protein={totals.protein} carbs={totals.carbs} fats={totals.fats} targets={state.profile.nutritionTargets} />
          <GuideSection
            primaryTitle="You're on track with your calories today!"
            primaryDetail="You've logged a solid amount of protein and still have room for more carbs. Keep going!"
            items={[
              'Aim for 25–40g of protein per meal.',
              'Include fiber-rich carbs like oats, fruit or vegetables.',
              'Stay hydrated throughout the day.',
            ]}
          />
          <ExpandableSection title="Food Log" icon={<FoodLogIcon size={18} color={theme.accent.foreground} />} count={todayLogs.length}>
            <RecordList
              items={todayLogs}
              keyExtractor={(log) => log.id}
              resetKey={state.homeDate}
              emptyText="No foods logged for this date."
              renderItem={(log) => (
                <FoodEntryRow
                  food={log}
                  logged={log}
                  trailing={state.homeDate === TODAY ? (
                    <CircularActionButton
                      label={`Delete ${log.name}`}
                      tone="danger"
                      size={28}
                      onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: log.name, action: 'delete-food-log', logId: log.id } })}
                      icon={<Remove size={16} color="#FFFFFF" strokeWidth={2.6} />}
                    />
                  ) : undefined}
                  onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-details', logId: log.id } })}
                />
              )}
            />
          </ExpandableSection>
        </>
      ) : (
        <>
          <RangeSelector<WeightRange>
            accessibilityLabel="Weight range"
            value={range}
            onChange={setRange}
            options={['1W', '1M', '3M', '6M', '1Y'].map((value) => ({ value: value as WeightRange, label: value }))}
            customSelected={range === 'custom'}
            customRange={customWeightRange}
            maximumDate={TODAY}
            onCustomRangeChange={(nextRange) => {
              setCustomWeightRange(nextRange);
              setRange('custom');
            }}
          />
          <WeightHero
            range={range}
            customRange={customWeightRange}
            current={state.profile.currentWeightKg}
            target={state.profile.targetWeightKg}
            progress={filteredWeights.length > 1 ? filteredWeights[0].weightKg - filteredWeights[filteredWeights.length - 1].weightKg : 0}
          />
          <GuideSection
            primaryTitle="You're making good progress!"
            primaryDetail="You're tracking toward your goal with a steady downward trend."
            items={[
              'Aim for a steady loss of 0.25–1.0 kg per week.',
              'Stay consistent with your calorie and protein goals.',
              'Get plenty of sleep and stay hydrated.',
            ]}
          />
          <ExpandableSection
            title="Weight Log"
            icon={<Scale size={18} color={theme.accent.foreground} />}
            count={filteredWeights.length}
          >
            <RecordList
              items={filteredWeights}
              keyExtractor={(item) => item.id}
              resetKey={`${range}-${customWeightRange.start}-${customWeightRange.end}`}
              emptyText="No weight check-ins in this range."
              renderItem={(item) => (
                <WeightEntryRow
                  item={item}
                  previousWeightKg={previousWeightById.get(item.id)}
                  trailing={(
                    <CircularActionButton
                      label={`Delete ${item.weightKg.toFixed(1)} kg check-in`}
                      tone="danger"
                      size={28}
                      onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: `${item.weightKg.toFixed(1)} kg check-in`, action: 'delete-weight-checkin', checkInId: item.id } })}
                      icon={<Delete size={15} color="#FFFFFF" strokeWidth={2.4} />}
                    />
                  )}
                />
              )}
            />
          </ExpandableSection>
          <Button
            variant="flat-primary"
            size="normal"
            fullWidth
            style={styles.logWeightButton}
            onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'weight-checkin' } })}
          >
            Log weight
          </Button>
        </>
      )}
      </View>
    </AuthenticatedScreenShell>
  );
}

function WeightHero({ range, customRange, current, target, progress }: { range: WeightRange; customRange: DateRangeValue; current: number; target: number; progress: number }) {
  const theme = usePreviewTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const labels = buildWeightChartLabels(range, customRange);
  const selectedRangeLabel = formatSelectedWeightRange(range, customRange);
  const { actualValues, projectedValues } = buildWeightChartSeries(range, customRange, current, target);
  // Keep the chart scale stable across quick-range changes so line interpolation is visible,
  // while reserving equal space above and below Target so it never becomes the floor row.
  const halfSpan = Math.max(6, Math.abs(current - target) + 6);
  const chartDomain: readonly [number, number] = [Math.max(0, target - halfSpan), target + halfSpan];
  const transitionKey = `${range}-${customRange.start}-${customRange.end}`;

  return (
    <HeroCard style={[styles.weightHero, isWide && styles.weightHeroWide]}>
      <View style={[styles.weightRangeHeader, isWide && styles.weightRangeHeaderWide]}>
        <PreviewText variant="caption" tone="muted" style={[styles.weightRangeText, isWide && styles.weightRangeTextWide]}>{selectedRangeLabel}</PreviewText>
      </View>
      <View style={[styles.weightSummaryRow, isWide && styles.weightSummaryRowWide]}>
        <SummaryKpi label="Current" value={`${current.toFixed(1)}`} unit="kg" wide={isWide} />
        <View style={[styles.summaryDivider, { backgroundColor: theme.colors.divider }]} />
        <SummaryKpi label="Target" value={`${target.toFixed(1)}`} unit="kg" wide={isWide} />
        <View style={[styles.summaryDivider, { backgroundColor: theme.colors.divider }]} />
        <SummaryKpi label="Progress" value={`${progress < 0 ? '−' : '+'}${Math.abs(progress).toFixed(1)}`} unit="kg" valueColor={progress <= 0 ? theme.status.success : theme.status.error} wide={isWide} />
      </View>
      <TrendChartShell
        embedded
        hideTitle
        title="Weight progress"
        labels={labels}
        height={isWide ? 176 : 112}
        legendMinHeight={isWide ? 40 : 34}
        fillRemaining
        showYAxis
        yDomain={chartDomain}
        yTickCount={5}
        transitionKey={transitionKey}
        yAxisFormatter={(value) => `${value.toFixed(1)}`}
        series={[
          { key: 'actual', label: 'Actual', color: theme.accent.foreground, showPoints: true, values: actualValues },
          { key: 'projected', label: 'Projected', color: theme.status.info, showPoints: true, values: projectedValues },
          { key: 'target', label: 'Target', color: theme.metrics.calories, dashed: true, values: labels.map(() => target) },
        ]}
      />
    </HeroCard>
  );
}

function SummaryKpi({ label, value, unit, valueColor, wide = false }: { label: string; value: string; unit: string; valueColor?: string; wide?: boolean }) {
  return (
    <View style={styles.summaryKpi}>
      <PreviewText variant="caption" tone="muted" style={styles.summaryLabel}>{label}</PreviewText>
      <View style={styles.summaryValueRow}>
        <PreviewText variant="label" style={[styles.summaryValue, wide && styles.summaryValueWide, valueColor ? { color: valueColor } : null]}>{value}</PreviewText>
        <PreviewText variant="caption" tone="muted" style={styles.summaryUnit}>{unit}</PreviewText>
      </View>
    </View>
  );
}

function buildWeightChartSeries(range: WeightRange, customRange: DateRangeValue, current: number, target: number) {
  const rangeProfiles: Record<QuickRange, number[]> = {
    '1W': [79.0, 78.9, 78.8, 78.6, 78.5, 78.3, current],
    '1M': [80.4, 80.0, 79.7, 79.3, 79.0, 78.6, current],
    '3M': [82.2, 81.7, 81.1, 80.5, 79.8, 79.0, current],
    '6M': [83.5, 82.9, 82.2, 81.4, 80.5, 79.3, current],
    '1Y': [84.0, 83.4, 82.7, 81.8, 80.7, 79.3, current],
  };
  const customSpanDays = Math.max(1, Math.round((new Date(`${customRange.end}T12:00:00Z`).getTime() - new Date(`${customRange.start}T12:00:00Z`).getTime()) / 86400000));
  const customProfile = customSpanDays <= 14 ? rangeProfiles['1W'] : customSpanDays <= 60 ? rangeProfiles['1M'] : customSpanDays <= 150 ? rangeProfiles['3M'] : customSpanDays <= 270 ? rangeProfiles['6M'] : rangeProfiles['1Y'];
  const actualValues = [...(range === 'custom' ? customProfile : rangeProfiles[range])];
  actualValues[actualValues.length - 1] = current;
  const projectedEnd = Math.max(target + 1.2, current - 2.4);
  const projectedStart = Math.max(current + 0.4, actualValues[0] - 0.3);
  const projectedValues = actualValues.map((_, index) => projectedStart + (projectedEnd - projectedStart) * (index / (actualValues.length - 1)));
  return { actualValues, projectedValues };
}

function filterWeightsForRange(items: PreviewWeightCheckIn[], range: WeightRange, customRange: DateRangeValue) {
  const end = range === 'custom' ? customRange.end : TODAY;
  const start = range === 'custom' ? customRange.start : rangeStart(TODAY, range);
  return [...items]
    .filter((item) => {
      const date = item.timestamp.slice(0, 10);
      return date >= start && date <= end;
    })
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

function rangeStart(end: string, range: QuickRange) {
  const days = range === '1W' ? 6 : range === '1M' ? 30 : range === '3M' ? 90 : range === '6M' ? 180 : 365;
  return shiftDate(end, -days);
}

function buildWeightChartLabels(range: WeightRange, customRange: DateRangeValue) {
  if (range === '1W') return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  if (range === 'custom') return buildRangeLabels(customRange.start, customRange.end);
  return ['Aug 26', 'Sep 2', 'Sep 9', 'Sep 16', 'Sep 23', 'Sep 30', 'Oct 7'];
}

function buildRangeLabels(start: string, end: string) {
  const startDate = new Date(`${start}T12:00:00Z`);
  const endDate = new Date(`${end}T12:00:00Z`);
  const span = Math.max(1, endDate.getTime() - startDate.getTime());
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate.getTime() + span * (index / 6));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  });
}

function formatSelectedWeightRange(range: WeightRange, customRange: DateRangeValue) {
  const start = range === 'custom' ? customRange.start : rangeStart(TODAY, range);
  const end = range === 'custom' ? customRange.end : TODAY;
  const startDate = new Date(`${start}T12:00:00Z`);
  const endDate = new Date(`${end}T12:00:00Z`);
  const startLabel = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const endLabel = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return `${startLabel} – ${endLabel}`;
}

function shiftDate(dateKey: string, days: number) {
  const value = new Date(`${dateKey}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function formatHomeDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

const styles = StyleSheet.create({
  modeContent: { gap: previewSpacing.sm },
  weightHero: { gap: 10 },
  weightHeroWide: { gap: 14, paddingVertical: 20, paddingHorizontal: 22 },
  weightRangeHeader: { minHeight: 20, alignItems: 'center', justifyContent: 'center', paddingTop: 1 },
  weightRangeHeaderWide: { minHeight: 24 },
  weightRangeText: { fontSize: 11.5, lineHeight: 15, fontWeight: '600', textAlign: 'center' },
  weightRangeTextWide: { fontSize: 13, lineHeight: 17 },
  weightSummaryRow: { minHeight: 46, flexDirection: 'row', alignItems: 'stretch', paddingHorizontal: 3 },
  weightSummaryRowWide: { minHeight: 58, paddingHorizontal: 20 },
  summaryKpi: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 4 },
  summaryDivider: { width: StyleSheet.hairlineWidth, marginVertical: 5 },
  summaryLabel: { fontSize: 9.5, lineHeight: 12, textAlign: 'center' },
  summaryValueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 3 },
  summaryValue: { fontSize: 18, lineHeight: 21, fontWeight: '700' },
  summaryValueWide: { fontSize: 21, lineHeight: 24 },
  summaryUnit: { fontSize: 9.5, lineHeight: 12 },
  logWeightButton: { height: 44, borderRadius: previewRadii.pill, paddingHorizontal: previewSpacing.lg },
});
