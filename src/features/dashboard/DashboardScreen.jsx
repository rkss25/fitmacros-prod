import { useMemo } from 'react';
import InlineNotice from '../../components/ui/InlineNotice';
import AdSlot from '../../components/ads/AdSlot';
import MealCategoryLogCard from './components/MealCategoryLogCard';
import TodayGuidanceCard from './components/TodayGuidanceCard';
import TodaySummaryHeroCard from './components/TodaySummaryHeroCard';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useProfileRecord } from '../../stores/profileStore.selectors';
import {
  useSetTemplateFavoriteAction,
  useTemplates,
} from '../../stores/templateStore.selectors';
import { useEngineTargetState } from '../../stores/targetStore.selectors';
import {
  useClearTodayErrorAction,
  useHistoryDays,
  useRemoveDayEntryAction,
  useLoadHistoryDaysAction,
  useTodayEntries,
  useTodayEntriesLoading,
  useTodayError,
  useTodaySummaryLoading,
  useTodayTotals,
} from '../../stores/dailyLogStore.selectors';
import {
  useResolveFeedbackAction,
} from '../../stores/uiStore.selectors';
import { getTodayKey } from '../../lib/utils/date';
import {
  buildDashboardMealCategoryGroups,
  getDashboardScreenModel,
} from './lib/dashboardViewModel';
import { buildTodayGuidanceCards } from './lib/todayGuidance';
import useDashboardEntriesController from './lib/useDashboardEntriesController';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './DashboardScreen.module.css';

export default function DashboardScreen() {
  const user = useAuthUser();
  const profileRecord = useProfileRecord();
  const targetState = useEngineTargetState(profileRecord?.profile || null);
  const resolveFeedback = useResolveFeedbackAction();

  const todayTotals = useTodayTotals();
  const todayEntries = useTodayEntries();
  const todaySummaryLoading = useTodaySummaryLoading();
  const todayEntriesLoading = useTodayEntriesLoading();
  const todayError = useTodayError();
  const historyDays = useHistoryDays();
  const loadHistoryDays = useLoadHistoryDaysAction();

  const clearTodayError = useClearTodayErrorAction();
  const removeDayEntry = useRemoveDayEntryAction();

  const templates = useTemplates();
  const setTemplateFavorite = useSetTemplateFavoriteAction();

  const dashboardModel = getDashboardScreenModel({
    profileRecord,
    todayTotals,
    activeTarget: targetState.active,
    todayEntriesCount: todayEntries.length,
  });
  const todayKey = getTodayKey();

  const dashboardInsights = useMemo(() => buildTodayGuidanceCards({
    totals: todayTotals,
    activeTarget: targetState.active,
    todayEntriesCount: todayEntries.length,
    templates,
    historyDays,
    todayDayId: todayKey,
  }), [historyDays, targetState.active, templates, todayEntries.length, todayKey, todayTotals]);

  const {
    remainingCalories,
    burnedCalories,
    macroCards,
    target,
    totals,
  } = dashboardModel;

  const {
    deleteAction,
    handleDeleteEntry,
  } = useDashboardEntriesController({
    userId: user?.uid || '',
    historyDays,
    todayEntries,
    removeDayEntry,
    clearTodayError,
    resolveFeedback,
    loadHistoryDays,
  });

  const mealCategoryGroups = useMemo(
    () => buildDashboardMealCategoryGroups(deleteAction.visibleItems),
    [deleteAction.visibleItems]
  );
  const templatesById = useMemo(
    () =>
      templates.reduce((accumulator, template) => {
        if (template?.id) {
          accumulator[template.id] = template;
        }

        return accumulator;
      }, {}),
    [templates]
  );

  async function handleTemplateFavoriteToggle(template) {
    if (!template?.id || !user?.uid) {
      return;
    }

    const nextFavorite = template.favorite !== true;
    const updated = await setTemplateFavorite(user.uid, template.id, nextFavorite);

    resolveFeedback({
      variant: updated ? 'success' : 'error',
      message: updated
        ? nextFavorite
          ? 'Added to Favorites'
          : 'Removed from Favorites'
        : 'Favorite update failed',
    });
  }

  return (
    <section className={screenStyles.page}>
      {todayError ? (
        <InlineNotice
          variant="error"
          className={styles.errorNotice}
          actions={
            <button
              type="button"
              onClick={clearTodayError}
              data-no-press="true"
              className={styles.dismissButton}
            >
              Dismiss
            </button>
          }
        >
          {todayError}
        </InlineNotice>
      ) : null}

      <div className={styles.sections}>
        <TodaySummaryHeroCard
          loggedCalories={totals.kcal}
          remainingCalories={remainingCalories}
          targetCalories={target.kcal}
          burnedCalories={burnedCalories}
          macroCards={macroCards}
          loading={todaySummaryLoading}
        />

        <div className={styles.followUpContent}>
          <TodayGuidanceCard
            insights={dashboardInsights}
            emptyTitle="No today guidance yet"
          />

          <AdSlot placementKey="dashboardMain" />

          <section className={styles.mealSection} aria-label="Logged foods by meal">
            <div className={styles.mealGrid} aria-busy={todayEntriesLoading && !todaySummaryLoading}>
              {mealCategoryGroups.map((mealGroup) => (
                <MealCategoryLogCard
                  key={mealGroup.key}
                  mealGroup={mealGroup}
                  loading={todayEntriesLoading && !todaySummaryLoading}
                  deleteAction={deleteAction}
                  templatesById={templatesById}
                  onTemplateFavoriteToggle={handleTemplateFavoriteToggle}
                  onDeleteEntry={handleDeleteEntry}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
