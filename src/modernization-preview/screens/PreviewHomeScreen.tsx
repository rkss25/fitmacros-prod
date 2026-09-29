import { useMemo } from 'react';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewHomeMode, PreviewQuickRange } from '../state/types';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { GuideSection } from '../components/Expandable';
import { FoodEntryRow, WeightEntryRow } from '../components/DomainRows';
import { RecordList, RecordRemoveAction, RecordSection } from '../components/Records';
import { NutritionSummaryHero, WeightSummaryHero } from '../components/Analytics';
import { DateNavigator, RangeSelector, SegmentedControl } from '../components/Controls';
import { Button } from '../components/Button';
import { PreviewText } from '../components/PreviewText';

const TODAY = '2026-09-27';
const HOME_MODES: ReadonlyArray<{ value: PreviewHomeMode; label: string }> = [
  { value: 'nutrients', label: 'Nutrients' },
  { value: 'weight', label: 'Weight' },
];
const WEIGHT_RANGES: ReadonlyArray<{ value: PreviewQuickRange; label: string }> = [
  { value: '1W', label: '1W' },
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '6M', label: '6M' },
  { value: '1Y', label: '1Y' },
];
const WEIGHT_RANGE_DAYS: Record<PreviewQuickRange, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '6M': 180,
  '1Y': 365,
};

export default function PreviewHomeScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const FoodLogIcon = previewIcons.mealLog;
  const WeightLogIcon = previewIcons.weight;

  const selectedDateLogs = useMemo(
    () => state.foodLogs
      .filter((item) => item.timestamp.startsWith(state.homeDate))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [state.foodLogs, state.homeDate],
  );
  const totals = useMemo(() => selectedDateLogs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 }), [selectedDateLogs]);

  const chronologicalWeights = useMemo(
    () => [...state.weightCheckIns].sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [state.weightCheckIns],
  );
  const previousWeightById = useMemo(() => new Map(
    chronologicalWeights.map((item, index) => [item.id, chronologicalWeights[index - 1]?.weightKg]),
  ), [chronologicalWeights]);
  const startingWeightKg = chronologicalWeights[0]?.weightKg ?? state.profile.currentWeightKg;
  const latestCheckIn = chronologicalWeights[chronologicalWeights.length - 1];
  const currentWeightKg = latestCheckIn?.weightKg ?? state.profile.currentWeightKg;
  const lastCheckInLabel = latestCheckIn ? formatCheckInDate(latestCheckIn.timestamp) : 'No check-in yet';

  const weightRangeCutoff = useMemo(
    () => shiftIsoDate(TODAY, -(WEIGHT_RANGE_DAYS[state.homeWeightRange] - 1)),
    [state.homeWeightRange],
  );
  const visibleWeights = useMemo(
    () => chronologicalWeights
      .filter((item) => item.timestamp.slice(0, 10) >= weightRangeCutoff)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [chronologicalWeights, weightRangeCutoff],
  );

  const showNutrients = state.homeMode === 'nutrients';

  return (
    <AuthenticatedScreenShell activeRoute="home">
      <PreviewText variant="hero">Today</PreviewText>

      <SegmentedControl<PreviewHomeMode>
        accessibilityLabel="Home view"
        value={state.homeMode}
        options={HOME_MODES}
        onChange={(mode) => dispatch({ type: 'SET_HOME_MODE', mode })}
      />

      {showNutrients ? (
        <DateNavigator
          label={formatHomeDateLabel(state.homeDate)}
          selectedDate={state.homeDate}
          maximumDate={TODAY}
          canGoNext={state.homeDate < TODAY}
          onPrevious={() => dispatch({ type: 'SET_HOME_DATE', date: shiftIsoDate(state.homeDate, -1) })}
          onNext={() => dispatch({ type: 'SET_HOME_DATE', date: shiftIsoDate(state.homeDate, 1) })}
          onDateChange={(date) => dispatch({ type: 'SET_HOME_DATE', date })}
        />
      ) : (
        <RangeSelector<PreviewQuickRange>
          accessibilityLabel="Weight range"
          value={state.homeWeightRange}
          options={WEIGHT_RANGES}
          density="standard"
          onChange={(range) => dispatch({ type: 'SET_HOME_WEIGHT_RANGE', range })}
        />
      )}

      {showNutrients ? (
        <NutritionSummaryHero
          calories={totals.calories}
          protein={totals.protein}
          carbs={totals.carbs}
          fats={totals.fats}
          targets={state.profile.nutritionTargets}
        />
      ) : (
        <WeightSummaryHero
          startingWeightKg={startingWeightKg}
          currentWeightKg={currentWeightKg}
          targetWeightKg={state.profile.targetWeightKg}
          lastCheckInLabel={lastCheckInLabel}
        />
      )}

      <GuideSection
        primaryTitle="You're on track with your calories today!"
        primaryDetail="You've logged a solid amount of protein and still have room for more carbs. Keep going!"
        items={[
          'Aim for 25–40g of protein per meal.',
          'Include fiber-rich carbs like oats, fruit or vegetables.',
          'Stay hydrated throughout the day.',
        ]}
      />

      {showNutrients ? (
        <RecordSection
          title="Food Log"
          icon={<FoodLogIcon size={18} color={theme.accent.foreground} />}
          count={selectedDateLogs.length}
          collapsible
          borderless
        >
          <RecordList
            items={selectedDateLogs}
            keyExtractor={(log) => log.id}
            resetKey={state.homeDate}
            emptyText="No foods logged for this date."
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
      ) : (
        <RecordSection
          title="Weight Log"
          icon={<WeightLogIcon size={18} color={theme.accent.foreground} />}
          count={visibleWeights.length}
          collapsible
          borderless
        >
          <RecordList
            items={visibleWeights}
            keyExtractor={(item) => item.id}
            resetKey={state.homeWeightRange}
            emptyText="No weight check-ins in this range."
            renderItem={(item) => (
              <WeightEntryRow
                item={item}
                previousWeightKg={previousWeightById.get(item.id)}
                trailing={(
                  <RecordRemoveAction
                    label={`Remove ${item.weightKg.toFixed(1)} kg check-in`}
                    onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: `${item.weightKg.toFixed(1)} kg check-in`, action: 'delete-weight-checkin', checkInId: item.id } })}
                  />
                )}
              />
            )}
          />
          <Button variant="secondary" fullWidth onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'weight-checkin' } })}>Log weight</Button>
        </RecordSection>
      )}
    </AuthenticatedScreenShell>
  );
}

function shiftIsoDate(date: string, amount: number) {
  const parsed = new Date(`${date}T12:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + amount);
  return parsed.toISOString().slice(0, 10);
}

function formatHomeDateLabel(date: string) {
  if (date === TODAY) return 'Today';
  return new Date(`${date}T12:00:00.000Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.slice(0, 4) === TODAY.slice(0, 4) ? undefined : 'numeric',
    timeZone: 'UTC',
  });
}

function formatCheckInDate(timestamp: string) {
  const date = new Date(timestamp);
  const dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return timestamp.startsWith(TODAY) ? 'Today' : dateLabel;
}