import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SegmentedControl, DateNavigator, RangeSelector } from '../components/Controls';
import { HeroCard } from '../components/Cards';
import { PreviewText } from '../components/PreviewText';
import { ExpandableSection, GuideSection } from '../components/Expandable';
import { FoodEntryRow, WeightEntryRow } from '../components/DomainRows';
import { CircularActionButton } from '../components/Button';
import { NutritionSummaryHero } from '../components/Analytics';
import { TrendChartShell } from '../charts/TrendChartShell';

type HomeMode = 'nutrients' | 'weight';
type Range = '1W' | '1M' | '3M' | '6M' | '1Y';

const TODAY = '2026-09-27';

export default function PreviewHomeScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [mode, setMode] = useState<HomeMode>('nutrients');
  const [range, setRange] = useState<Range>('1M');
  const todayLogs = state.foodLogs
    .filter((item) => item.timestamp.startsWith(state.homeDate))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const totals = useMemo(() => todayLogs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 }), [todayLogs]);
  const Delete = previewIcons.delete;
  const FoodLogIcon = previewIcons.eaten;
  const Scale = previewIcons.weight;
  const Plus = previewIcons.add;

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
            canGoNext={state.homeDate !== TODAY}
            onPrevious={() => dispatch({ type: 'SET_HOME_DATE', date: shiftDate(state.homeDate, -1) })}
            onNext={() => dispatch({ type: 'SET_HOME_DATE', date: shiftDate(state.homeDate, 1) > TODAY ? TODAY : shiftDate(state.homeDate, 1) })}
            onCalendar={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'date-picker', context: 'home' } })}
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
          <RangeSelector<Range>
            accessibilityLabel="Weight range"
            value={range}
            onChange={setRange}
            options={['1W', '1M', '3M', '6M', '1Y'].map((value) => ({ value: value as Range, label: value }))}
          />
          <WeightHero
            range={range}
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
            count={state.weightCheckIns.length}
            headerAction={(
              <CircularActionButton
                label="Add weight check-in"
                tone="accent"
                size={27}
                onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'weight-checkin' } })}
                icon={<Plus size={15} color="#FFFFFF" />}
              />
            )}
          >
            {[...state.weightCheckIns]
              .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
              .map((item) => (
                <WeightEntryRow
                  key={item.id}
                  item={item}
                  trailing={(
                    <CircularActionButton
                      label="Remove weight check-in"
                      tone="danger"
                      size={28}
                      onPress={() => dispatch({ type: 'DELETE_WEIGHT_CHECKIN', checkInId: item.id })}
                      icon={<Delete size={15} color="#FFFFFF" strokeWidth={2.4} />}
                    />
                  )}
                />
              ))}
          </ExpandableSection>
        </>
      )}
    </AuthenticatedScreenShell>
  );
}

function WeightHero({ range, current, target }: { range: Range; current: number; target: number }) {
  const theme = usePreviewTheme();
  const labels = range === '1W'
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Aug 26', 'Sep 2', 'Sep 9', 'Sep 16', 'Sep 23', 'Sep 30', 'Oct 7'];
  return (
    <HeroCard style={styles.weightHero}>
      <View style={styles.weightSummaryRow}>
        <SummaryKpi label="Current" value={`${current.toFixed(1)}`} unit="kg" />
        <View style={[styles.summaryDivider, { backgroundColor: theme.colors.divider }]} />
        <SummaryKpi label={`Change (${range})`} value="−1.6" unit="kg" valueColor={theme.status.success} />
        <View style={[styles.summaryDivider, { backgroundColor: theme.colors.divider }]} />
        <SummaryKpi label="Goal" value={`${target.toFixed(1)}`} unit="kg" />
      </View>
      <TrendChartShell
        embedded
        title="Weight progress"
        labels={labels}
        height={180}
        series={[
          { key: 'checked', label: 'Checked-in', color: theme.accent.foreground, showPoints: true, values: [80.4, 79.8, 79.4, 78.9, 78.6, 78.4, current] },
          { key: 'projected', label: 'Projected', color: theme.status.success, values: [79.8, 79.0, 78.3, 77.5, 76.8, 76.2, 75.6] },
          { key: 'target', label: 'Target', color: theme.metrics.calories, values: [target, target, target, target, target, target, target] },
        ]}
      />
    </HeroCard>
  );
}

function SummaryKpi({ label, value, unit, valueColor }: { label: string; value: string; unit: string; valueColor?: string }) {
  return (
    <View style={styles.summaryKpi}>
      <PreviewText variant="caption" tone="muted">{label}</PreviewText>
      <PreviewText variant="hero" style={[styles.summaryValue, valueColor ? { color: valueColor } : null]}>{value}</PreviewText>
      <PreviewText variant="caption" tone="muted">{unit}</PreviewText>
    </View>
  );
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
  weightHero: { gap: previewSpacing.sm },
  weightSummaryRow: { flexDirection: 'row', alignItems: 'stretch' },
  summaryKpi: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  summaryDivider: { width: StyleSheet.hairlineWidth, marginVertical: 4 },
  summaryValue: { fontSize: 24, lineHeight: 28 },
});
