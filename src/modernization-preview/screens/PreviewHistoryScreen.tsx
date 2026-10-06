import { useMemo, useState } from 'react';

import { HistorySummaryHero, NutritionSummaryHero } from '../components/Analytics';
import { CircularActionButton, PageAction } from '../components/Button';
import { DateNavigator, RangeSelector, SegmentedControl } from '../components/Controls';
import { DailyBreakdownRow, FoodEntryRow } from '../components/DomainRows';
import { RecordList, RecordRemoveAction, RecordSection } from '../components/Records';
import { AuthenticatedScreenShell } from '../components/Shells';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewHistoryMode, PreviewRangeSelection } from '../state/types';
import {
  buildPreviewHistoryViewModel,
  shiftPreviewHistoryDate,
  type PreviewHistorySummaryMode,
} from '../view-models/historyViewModel';

type HistoryRange = PreviewRangeSelection;
type SummaryMode = PreviewHistorySummaryMode;

export default function PreviewHistoryScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [summaryMode, setSummaryMode] = useState<SummaryMode>('total');
  const Forward = previewIcons.forward;

  const historyViewModel = useMemo(
    () => buildPreviewHistoryViewModel({
      foodLogs: state.foodLogs,
      adjustmentDate: state.adjustmentDate,
      summaryMode,
    }),
    [state.adjustmentDate, state.foodLogs, summaryMode],
  );

  const summaryMetrics = historyViewModel.summaryMetrics.map((metric) => ({
    ...metric,
    color: metric.label === 'Calories'
      ? theme.metrics.calories
      : metric.label === 'Protein'
        ? theme.metrics.protein
        : metric.label === 'Carbs'
          ? theme.metrics.carbs
          : theme.metrics.fats,
    icon: metric.label === 'Calories'
      ? <previewIcons.calories size={18} color={theme.metrics.calories} />
      : metric.label === 'Protein'
        ? <previewIcons.protein size={18} color={theme.metrics.protein} />
        : metric.label === 'Carbs'
          ? <previewIcons.carbs size={18} color={theme.metrics.carbs} />
          : <previewIcons.fats size={18} color={theme.metrics.fats} />,
  }));

  return (
    <AuthenticatedScreenShell activeRoute="history">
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
            maximumDate={historyViewModel.historyMaximumDate}
            onCustomRangeChange={(customRange) => dispatch({ type: 'SET_HISTORY_RANGE', range: 'custom', customRange })}
          />
          <HistorySummaryHero
            rangeLabel={state.historyRange}
            mode={summaryMode}
            onModeChange={setSummaryMode}
            metrics={summaryMetrics}
          />
          <RecordSection
            title="Daily Breakdown"
            icon={<previewIcons.calendar size={18} color={theme.accent.foreground} />}
            count={historyViewModel.dailyData.length}
            collapsible
          >
            <RecordList
              items={historyViewModel.dailyData}
              keyExtractor={(day) => day.dateKey}
              emptyText="No days logged."
              renderItem={(day) => (
                <DailyBreakdownRow
                  date={day.label}
                  foods={day.foods}
                  calories={day.calories}
                  proteinG={day.protein}
                  carbsG={day.carbs}
                  fatG={day.fats}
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
              )}
            />
          </RecordSection>
        </>
      ) : (
        <>
          <DateNavigator
            label={historyViewModel.adjustmentDateLabel}
            onPrevious={() => dispatch({
              type: 'SET_ADJUSTMENT_DATE',
              date: shiftPreviewHistoryDate(state.adjustmentDate, -1),
            })}
            onNext={() => {
              const nextDate = shiftPreviewHistoryDate(state.adjustmentDate, 1);
              dispatch({
                type: 'SET_ADJUSTMENT_DATE',
                date: nextDate > historyViewModel.adjustmentMaximumDate
                  ? historyViewModel.adjustmentMaximumDate
                  : nextDate,
              });
            }}
            canGoNext={state.adjustmentDate !== historyViewModel.adjustmentMaximumDate}
            selectedDate={state.adjustmentDate}
            maximumDate={historyViewModel.adjustmentMaximumDate}
            onDateChange={(date) => dispatch({ type: 'SET_ADJUSTMENT_DATE', date })}
          />
          <NutritionSummaryHero
            calories={historyViewModel.adjustmentTotals.calories}
            protein={historyViewModel.adjustmentTotals.protein}
            carbs={historyViewModel.adjustmentTotals.carbs}
            fats={historyViewModel.adjustmentTotals.fats}
            burned={0}
            targets={state.profile.nutritionTargets}
          />
          <RecordSection
            title="Food Log"
            icon={<previewIcons.mealLog size={18} color={theme.accent.foreground} />}
            count={historyViewModel.adjustmentLogs.length}
            collapsible
          >
            <RecordList
              items={historyViewModel.adjustmentLogs}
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
          </RecordSection>
          <PageAction
            onPress={() => dispatch({
              type: 'SET_OVERLAY',
              overlay: { type: 'adjustment-add-food', date: state.adjustmentDate },
            })}
          >
            Add food
          </PageAction>
        </>
      )}
    </AuthenticatedScreenShell>
  );
}
