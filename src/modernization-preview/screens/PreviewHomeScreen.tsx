import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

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
import { Button, CircularActionButton } from '../components/Button';
import { NutritionSummaryHero } from '../components/Analytics';
import { TrendChartShell } from '../charts/TrendChartShell';
import type { DateRangeValue } from '../components/NativeDatePickerLauncher.types';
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
  const [visibleWeightCount, setVisibleWeightCount] = useState(5);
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

  useEffect(() => setVisibleWeightCount(5), [range, customWeightRange.start, customWeightRange.end]);

  const Delete = previewIcons.delete;
  const FoodLogIcon = previewIcons.eaten;
  const Scale = previewIcons.weight;

  return (
    <AuthenticatedScreenShell activeRoute="home">
      <SegmentedControl<HomeMode>
        accessibilityLabel="Home mode"
        value={mode}
        onChange={setMode}
        options={[{ value: 'nutrients', label: 'Nutrients' }, { value: 'weight', label: 'Weight' }]}
      />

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
            {todayLogs.length === 0 ? (
              <PreviewText variant="detail" tone="muted">No foods logged for this date.</PreviewText>
            ) : todayLogs.map((log) => (
              <FoodEntryRow
                key={log.id}
                food={log}
                logged={log}
                trailing={state.homeDate === TODAY ? (
                  <CircularActionButton
                    label={`Remove ${log.name}`}
                    tone="danger"
                    size={28}
                    onPress={() => dispatch({ type: 'DELETE_FOOD_LOG', logId: log.id })}
                    icon={<Delete size={15} color="#FFFFFF" strokeWidth={2.4} />}
                  />
                ) : undefined}
                onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-details', logId: log.id } })}
              />
            ))}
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
            {filteredWeights.length === 0 ? (
              <PreviewText variant="detail" tone="muted">No weight check-ins in this range.</PreviewText>
            ) : filteredWeights.slice(0, visibleWeightCount).map((item) => (
              <WeightEntryRow
                key={item.id}
                item={item}
                previousWeightKg={previousWeightById.get(item.id)}
                trailing={(
                  <CircularActionButton
                    label={`Delete ${item.weightKg.toFixed(1)} kg check-in`}
                    tone="danger"
                    size={28}
                    onPress={() => dispatch({ type: 'DELETE_WEIGHT_CHECKIN', checkInId: item.id })}
                    icon={<Delete size={15} color="#FFFFFF" strokeWidth={2.4} />}
                  />
                )}
              />
            ))}
            {visibleWeightCount < filteredWeights.length ? (
              <Button
                variant="tertiary"
                size="compact"
                style={styles.loadMoreButton}
                onPress={() => setVisibleWeightCount((current) => Math.min(current + 5, filteredWeights.length))}
              >
                Load more
              </Button>
            ) : null}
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
    </AuthenticatedScreenShell>
  );
}

function WeightHero({ range, customRange, current, target }: { range: WeightRange; customRange: DateRangeValue; current: number; target: number }) {
  const theme = usePreviewTheme();
  const labels = buildWeightChartLabels(range, customRange);
  const rangeLabel = range === 'custom' ? 'Custom' : range;
  return (
    <HeroCard style={styles.weightHero}>
      <View style={styles.weightSummaryRow}>
        <SummaryKpi label="Current" value={`${current.toFixed(1)}`} unit="kg" />
        <View style={[styles.summaryDivider, { backgroundColor: theme.colors.divider }]} />
        <SummaryKpi label={`Change (${rangeLabel})`} value="−1.6" unit="kg" valueColor={theme.status.success} />
        <View style={[styles.summaryDivider, { backgroundColor: theme.colors.divider }]} />
        <SummaryKpi label="Goal" value={`${target.toFixed(1)}`} unit="kg" />
      </View>
      <TrendChartShell
        embedded
        hideTitle
        title="Weight progress"
        labels={labels}
        height={144}
        showYAxis
        yAxisFormatter={(value) => `${value.toFixed(1)}`}
        series={[
          { key: 'actual', label: 'Actual', color: theme.accent.foreground, showPoints: true, values: [80.4, 79.8, 79.4, 78.9, 78.6, 78.4, current] },
          { key: 'projected', label: 'Projected', color: theme.status.info, showPoints: true, values: [79.9, 79.3, 78.7, 78.1, 77.5, 76.9, 76.3] },
          { key: 'target', label: 'Target', color: theme.metrics.calories, dashed: true, values: [target, target, target, target, target, target, target] },
        ]}
      />
    </HeroCard>
  );
}

function SummaryKpi({ label, value, unit, valueColor }: { label: string; value: string; unit: string; valueColor?: string }) {
  return (
    <View style={styles.summaryKpi}>
      <PreviewText variant="caption" tone="muted" style={styles.summaryLabel}>{label}</PreviewText>
      <View style={styles.summaryValueRow}>
        <PreviewText variant="label" style={[styles.summaryValue, valueColor ? { color: valueColor } : null]}>{value}</PreviewText>
        <PreviewText variant="caption" tone="muted" style={styles.summaryUnit}>{unit}</PreviewText>
      </View>
    </View>
  );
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

function shiftDate(dateKey: string, days: number) {
  const value = new Date(`${dateKey}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function formatHomeDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

const styles = StyleSheet.create({
  weightHero: { gap: 7 },
  weightSummaryRow: { minHeight: 42, flexDirection: 'row', alignItems: 'stretch' },
  summaryKpi: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 3 },
  summaryDivider: { width: StyleSheet.hairlineWidth, marginVertical: 2 },
  summaryLabel: { fontSize: 9.5, lineHeight: 12, textAlign: 'center' },
  summaryValueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 3 },
  summaryValue: { fontSize: 18, lineHeight: 21, fontWeight: '700' },
  summaryUnit: { fontSize: 9.5, lineHeight: 12 },
  loadMoreButton: { alignSelf: 'center', borderRadius: previewRadii.pill, paddingHorizontal: previewSpacing.md },
  logWeightButton: { height: 44, borderRadius: previewRadii.pill, paddingHorizontal: previewSpacing.lg },
});
