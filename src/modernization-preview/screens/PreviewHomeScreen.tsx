import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { getTodayScene } from '../foundation/todayScenes';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { AuthenticatedScreenShell } from '../components/Shells';
import { GuideSection } from '../components/Expandable';
import { FoodEntryRow } from '../components/DomainRows';
import { RecordList, RecordRemoveAction, RecordSection } from '../components/Records';
import { TodayHeroCarousel, TodaySceneHeader, type TodayHeroPage } from '../components/TodayHero';

export default function PreviewHomeScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [heroPage, setHeroPage] = useState<TodayHeroPage>('nutrients');
  const scene = getTodayScene(state.todayScene);
  const todayLogs = useMemo(
    () => state.foodLogs
      .filter((item) => item.timestamp.startsWith(state.homeDate))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [state.foodLogs, state.homeDate],
  );
  const totals = useMemo(() => todayLogs.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.proteinG,
    carbs: sum.carbs + item.carbsG,
    fats: sum.fats + item.fatG,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 }), [todayLogs]);

  const FoodLogIcon = previewIcons.mealLog;
  const topNavForeground = scene.period === 'evening' ? '#FFFFFF' : '#14252B';
  const dateLabel = `Today, ${new Date(`${state.homeDate}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })}`;

  const guide = heroPage === 'weight'
    ? {
        primaryTitle: 'Steady progress, keep going!',
        primaryDetail: "You're moving closer to your goal. Consistency matters more than any single check-in.",
        items: [
          'Use the center + action whenever you want to add a new weight check-in.',
          'Compare long-term direction rather than day-to-day fluctuations.',
          'Keep nutrition and recovery habits consistent between check-ins.',
        ],
      }
    : {
        primaryTitle: "You're on track with your calories!",
        primaryDetail: "You've logged a solid amount of protein and still have room for more carbs.",
        items: [
          'Aim for 25–40g of protein per meal.',
          'Include fiber-rich carbs like oats, fruit or vegetables.',
          'Stay hydrated throughout the day.',
        ],
      };

  return (
    <AuthenticatedScreenShell
      activeRoute="home"
      backgroundSource={scene.image}
      immersiveTopNav
      topNavForeground={topNavForeground}
      contentStyle={styles.content}
    >
      <TodaySceneHeader period={scene.period} page={heroPage} dateLabel={dateLabel} />
      <TodayHeroCarousel
        calories={totals.calories}
        protein={totals.protein}
        carbs={totals.carbs}
        fats={totals.fats}
        targets={state.profile.nutritionTargets}
        weightCheckIns={state.weightCheckIns}
        targetWeightKg={state.profile.targetWeightKg}
        todayDate={state.homeDate}
        onPageChange={setHeroPage}
      />

      <GuideSection
        primaryTitle={guide.primaryTitle}
        primaryDetail={guide.primaryDetail}
        items={guide.items}
      />

      <RecordSection
        title="Food Log"
        icon={<FoodLogIcon size={18} color={theme.colors.neutralIcon} />}
        count={todayLogs.length}
        collapsible
        appearance="glass"
      >
        <RecordList
          items={todayLogs}
          keyExtractor={(log) => log.id}
          resetKey="today-food-log"
          emptyText="No foods logged today."
          renderItem={(log) => (
            <FoodEntryRow
              food={log}
              logged={log}
              appearance="glass"
              trailing={(
                <RecordRemoveAction
                  label={`Remove ${log.name}`}
                  tone="neutral"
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

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingTop: 4,
    gap: 10,
  },
});
