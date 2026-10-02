import { useMemo } from 'react';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { GuideSection } from '../components/Expandable';
import { FoodEntryRow } from '../components/DomainRows';
import { RecordList, RecordRemoveAction, RecordSection } from '../components/Records';
import { HeroCarousel } from '../components/HeroCarousel';
import { NutritionSummaryHero, WeightSummaryHero } from '../components/Analytics';
import { PreviewText } from '../components/PreviewText';

const TODAY = '2026-09-27';

export default function PreviewHomeScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const todayLogs = useMemo(
    () => state.foodLogs
      .filter((item) => item.timestamp.startsWith(TODAY))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [state.foodLogs],
  );
  const totals = useMemo(() => todayLogs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 }), [todayLogs]);
  const sortedWeights = useMemo(
    () => [...state.weightCheckIns].sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [state.weightCheckIns],
  );
  const startingWeightKg = sortedWeights[0]?.weightKg ?? state.profile.currentWeightKg;
  const latestCheckIn = sortedWeights[sortedWeights.length - 1];
  const currentWeightKg = latestCheckIn?.weightKg ?? state.profile.currentWeightKg;
  const lastCheckInLabel = latestCheckIn ? formatCheckInDate(latestCheckIn.timestamp) : 'No check-in yet';
  const FoodLogIcon = previewIcons.mealLog;

  return (
    <AuthenticatedScreenShell activeRoute="home">
      <PreviewText variant="hero">Today</PreviewText>

      <HeroCarousel
        pages={[
          <NutritionSummaryHero
            key="nutrients"
            calories={totals.calories}
            protein={totals.protein}
            carbs={totals.carbs}
            fats={totals.fats}
            targets={state.profile.nutritionTargets}
          />,
          <WeightSummaryHero
            key="weight"
            startingWeightKg={startingWeightKg}
            currentWeightKg={currentWeightKg}
            targetWeightKg={state.profile.targetWeightKg}
            lastCheckInLabel={lastCheckInLabel}
          />,
        ]}
      />

      <GuideSection
        mood="positive"
        primaryTitle="You're on track with your calories today!"
        primaryDetail="You've logged a solid amount of protein and still have room for more carbs. Keep going!"
        items={[
          'Aim for 25–40g of protein per meal.',
          'Include fiber-rich carbs like oats, fruit or vegetables.',
          'Stay hydrated throughout the day.',
        ]}
      />

      <RecordSection
        title="Food Log"
        icon={<FoodLogIcon size={20} color={theme.accent.foreground} />}
        count={todayLogs.length}
        collapsible
        defaultExpanded
        borderless
        quietSurface
        animateCount
      >
        <RecordList
          items={todayLogs}
          keyExtractor={(log) => log.id}
          resetKey={TODAY}
          emptyText="No foods logged today."
          divided
          animateMutations
          renderItem={(log) => (
            <FoodEntryRow
              food={log}
              logged={log}
              compact
              presentation="divider"
              trailing={(
                <RecordRemoveAction
                  label={`Remove ${log.name}`}
                  size={30}
                  icon="remove"
                  onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: log.name, action: 'delete-food-log', logId: log.id } })}
                />
              )}
              onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'food-details', logId: log.id } })}
            />
          )}
        />
      </RecordSection>
    </AuthenticatedScreenShell>
  );
}

function formatCheckInDate(timestamp: string) {
  const date = new Date(timestamp);
  const dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return timestamp.startsWith(TODAY) ? 'Today' : dateLabel;
}
