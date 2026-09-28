import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewHistoryMode, PreviewRangeSelection } from '../state/types';
import { AuthenticatedScreenShell } from '../components/Shells';
import { SegmentedControl, RangeSelector, DateNavigator, CountPill } from '../components/Controls';
import { HeroCard, SectionCard } from '../components/Cards';
import { MetricBar, NutritionSummaryHero } from '../components/Analytics';
import { PreviewText } from '../components/PreviewText';
import { DailyBreakdownRow, FoodEntryRow } from '../components/DomainRows';
import { Button, CircularActionButton } from '../components/Button';
import { RecordList, RecordRemoveAction } from '../components/Records';

type HistoryRange = PreviewRangeSelection;
type SummaryMode = 'total' | 'average';

export default function PreviewHistoryScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [visibleDays, setVisibleDays] = useState(10);
  const [summaryMode, setSummaryMode] = useState<SummaryMode>('total');
  const Forward = previewIcons.forward;
  const Add = previewIcons.add;

  const dailyData = useMemo(() => buildDailyBreakdown(state.foodLogs), [state.foodLogs]);
  const adjustmentLogs = state.foodLogs
    .filter((item) => item.timestamp.startsWith(state.adjustmentDate))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const adjustmentTotals = adjustmentLogs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  return (
    <AuthenticatedScreenShell
      activeRoute="history"
      floatingAction={state.historyMode === 'adjustment' ? (
        <Button
          fullWidth
          size="large"
          style={{ maxWidth: 290 }}
          onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'adjustment-add-food', date: state.adjustmentDate } })}
          icon={<Add size={18} color="#FFFFFF" />}
        >
          Add food
        </Button>
      ) : undefined}
    >
      <SegmentedControl<PreviewHistoryMode>
        accessibilityLabel="History mode"
        value={state.historyMode}
        onChange={(mode) => dispatch({ type: 'SET_HISTORY_MODE', mode })}
        options={[{ value: 'history', label: 'History' }, { value: 'adjustment', label: 'Adjustment' }]}
      />

      {state.historyMode === 'history' ? (
        <>
          <RangeSelector<HistoryRange>
            accessibilityLabel="History range"
            value={state.historyRange}
            onChange={(range) => dispatch({ type: 'SET_HISTORY_RANGE', range })}
            options={['1W', '1M', '3M', '6M', '1Y'].map((value) => ({ value: value as HistoryRange, label: value }))}
            customSelected={state.historyRange === 'custom'}
            customRange={state.historyCustomRange}
            maximumDate="2026-09-27"
            onCustomRangeChange={(customRange) => dispatch({ type: 'SET_HISTORY_RANGE', range: 'custom', customRange })}
          />
          <HistorySummary range={state.historyRange} mode={summaryMode} onModeChange={setSummaryMode} />
          <SectionCard
            title="Daily Breakdown"
            icon={<previewIcons.calendar size={17} color={theme.accent.foreground} />}
            trailing={<CountPill>{Math.min(visibleDays, dailyData.length)}</CountPill>}
          >
            {dailyData.slice(0, visibleDays).map((day) => (
              <DailyBreakdownRow
                key={day.dateKey}
                date={day.label}
                foods={day.foods}
                calories={day.calories}
                macros={`P ${day.protein}g · C ${day.carbs}g · F ${day.fats}g`}
                trailing={(
                  <CircularActionButton
                    label={`View ${day.label}`}
                    tone="neutral"
                    size={30}
                    onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'history-day', date: day.dateKey } })}
                    icon={<Forward size={16} color={theme.colors.neutralIcon} />}
                  />
                )}
              />
            ))}
            <View style={styles.paginationActions}>
              {visibleDays > 10 ? <Button variant="tertiary" size="small" onPress={() => setVisibleDays(10)}>Show Less</Button> : null}
              {visibleDays < dailyData.length ? <Button variant="tertiary" size="small" onPress={() => setVisibleDays((current) => Math.min(current + 10, dailyData.length))}>Show More</Button> : null}
            </View>
          </SectionCard>
        </>
      ) : (
        <>
          <DateNavigator
            label={formatLongDate(state.adjustmentDate)}
            onPrevious={() => dispatch({ type: 'SET_ADJUSTMENT_DATE', date: shiftDate(state.adjustmentDate, -1) })}
            onNext={() => dispatch({ type: 'SET_ADJUSTMENT_DATE', date: shiftDate(state.adjustmentDate, 1) > '2026-09-26' ? '2026-09-26' : shiftDate(state.adjustmentDate, 1) })}
            canGoNext={state.adjustmentDate !== '2026-09-26'}
            selectedDate={state.adjustmentDate}
            maximumDate="2026-09-26"
            onDateChange={(date) => dispatch({ type: 'SET_ADJUSTMENT_DATE', date })}
          />
          <NutritionSummaryHero
            calories={adjustmentTotals.calories}
            protein={adjustmentTotals.protein}
            carbs={adjustmentTotals.carbs}
            fats={adjustmentTotals.fats}
            burned={0}
            targets={state.profile.nutritionTargets}
          />
          <SectionCard title="Food Log" icon={<previewIcons.mealLog size={17} color={theme.accent.foreground} />} trailing={<CountPill>{adjustmentLogs.length}</CountPill>}>
            <RecordList
              items={adjustmentLogs}
              keyExtractor={(log) => log.id}
              resetKey={state.adjustmentDate}
              emptyText="No food entries on this date."
              renderItem={(log) => (
                <FoodEntryRow
                  food={log}
                  logged={log}
                  trailing={(
                    <RecordRemoveAction
                      label={`Remove ${log.name}`}
                      onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: log.name, action: 'delete-food-log', logId: log.id } })}
                    />
                  )}
                  onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-details', logId: log.id } })}
                />
              )}
            />
          </SectionCard>
        </>
      )}
    </AuthenticatedScreenShell>
  );
}

function HistorySummary({ range, mode, onModeChange }: { range: HistoryRange; mode: SummaryMode; onModeChange: (mode: SummaryMode) => void }) {
  const theme = usePreviewTheme();
  const multiplier = mode === 'average' ? 1 / 30 : 1;
  const metrics = [
    { label: 'Calories', value: 42680 * multiplier, target: 60000 * multiplier, unit: 'kcal', color: theme.metrics.calories, icon: <previewIcons.calories size={18} color={theme.metrics.calories} /> },
    { label: 'Protein', value: 3720 * multiplier, target: 4500 * multiplier, unit: 'g', color: theme.metrics.protein, icon: <previewIcons.protein size={18} color={theme.metrics.protein} /> },
    { label: 'Carbs', value: 4050 * multiplier, target: 7500 * multiplier, unit: 'g', color: theme.metrics.carbs, icon: <previewIcons.carbs size={18} color={theme.metrics.carbs} /> },
    { label: 'Fat', value: 1440 * multiplier, target: 2100 * multiplier, unit: 'g', color: theme.metrics.fats, icon: <previewIcons.fats size={18} color={theme.metrics.fats} /> },
  ];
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
      <SegmentedControl<SummaryMode>
        accessibilityLabel={`${range} nutrition summary mode`}
        value={mode}
        onChange={onModeChange}
        compact
        options={[{ value: 'total', label: 'Total' }, { value: 'average', label: 'Average' }]}
      />
    </HeroCard>
  );
}

function buildDailyBreakdown(logs: Array<{ timestamp: string; calories: number; proteinG: number; carbsG: number; fatG: number }>) {
  const baseDates = Array.from({ length: 20 }, (_, index) => { const date = new Date('2026-09-27T12:00:00Z'); date.setUTCDate(date.getUTCDate() - index); return date.toISOString().slice(0, 10); });
  return baseDates.map((dateKey, index) => {
    const actual = logs.filter((item) => item.timestamp.startsWith(dateKey));
    const fallbackFoods = Math.max(5, 8 - (index % 4));
    const actualTotals = actual.reduce((sum, item) => ({
      calories: sum.calories + item.calories,
      protein: sum.protein + item.proteinG,
      carbs: sum.carbs + item.carbsG,
      fats: sum.fats + item.fatG,
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
    return {
      dateKey,
      label: formatShortDate(dateKey),
      foods: actual.length || fallbackFoods,
      calories: actual.length ? actualTotals.calories : 1842 + index * 43,
      protein: actual.length ? actualTotals.protein : 117 + index * 2,
      carbs: actual.length ? actualTotals.carbs : 210 - index * 3,
      fats: actual.length ? actualTotals.fats : 45 + (index % 3) * 3,
    };
  });
}

function shiftDate(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatLongDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function formatShortDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

const styles = StyleSheet.create({
  paginationActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
