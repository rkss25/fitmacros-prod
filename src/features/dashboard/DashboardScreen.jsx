import { useEffect, useMemo } from 'react';
import AdPlacement from '../../components/ads/AdPlacement.web';
import MealCategoryLogCard from './components/MealCategoryLogCard';
import TodayGuidanceCard from './components/TodayGuidanceCard';
import TodaySummaryHeroCard from './components/TodaySummaryHeroCard';
import TodayMobileSummary from './components/TodayMobileSummary';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useProfileLoadStatus,
  useProfileLoading,
  useProfileRecord,
} from '../../stores/profileStore.selectors';
import {
  useSetTemplateFavoriteAction,
  useTemplates,
} from '../../stores/templateStore.selectors';
import {
  useEngineTargetState,
  useTargetLoadStatus,
  useTargetLoading,
} from '../../stores/targetStore.selectors';
import {
  useClearTodayErrorAction,
  useCoachingHistoryDaysForUser,
  useHistoryDays,
  useRemoveDayEntryAction,
  useLoadHistoryDaysAction,
  useTodayEntries,
  useTodayEntriesLoading,
  useTodayEntriesSettled,
  useTodayError,
  useTodaySummaryLoading,
  useTodaySummarySettled,
  useTodayTotals,
} from '../../stores/dailyLogStore.selectors';
import {
  useResolveFeedbackAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import { feedbackToastMaster, resolveFeedbackMessage } from '../../stores/uiStore.helpers';
import { getTodayKey } from '../../lib/utils/date';
import { useCoreEngineOutput } from '../../stores/coreEngine.selectors';
import {
  buildDashboardMealCategoryGroups,
  getDashboardScreenModel,
} from './lib/dashboardViewModel';
import { buildTodayGuidanceModel } from './lib/todayGuidance';
import { trackBrainSurfaceSuppression } from '../../lib/observability/brainTelemetry';
import useDashboardEntriesController from './lib/useDashboardEntriesController';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './DashboardScreen.module.css';

export default function DashboardScreen({ onAddFood } = {}) {
  const user = useAuthUser();
  const profileRecord = useProfileRecord();
  const profileLoading = useProfileLoading();
  const profileLoadStatus = useProfileLoadStatus();
  const targetLoading = useTargetLoading();
  const targetLoadStatus = useTargetLoadStatus();
  const targetState = useEngineTargetState(profileRecord?.profile || null);
  const resolveFeedback = useResolveFeedbackAction();
  const showFeedbackToast = useShowFeedbackToastAction();

  const todayTotals = useTodayTotals();
  const todayEntries = useTodayEntries();
  const todaySummaryLoading = useTodaySummaryLoading();
  const todayEntriesLoading = useTodayEntriesLoading();
  const todaySummarySettled = useTodaySummarySettled();
  const todayEntriesSettled = useTodayEntriesSettled();
  const todayError = useTodayError();
  const historyDays = useHistoryDays();
  const coachingHistoryDays = useCoachingHistoryDaysForUser(user?.uid || '');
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
  const todayEngineOutput = useCoreEngineOutput({
    profile: profileRecord?.profile || null,
    targetState,
    todayKey,
    userId: user?.uid || '',
  });

  const dashboardGuidanceModel = useMemo(() => buildTodayGuidanceModel({
    totals: todayTotals,
    activeTarget: targetState.active,
    todayEntriesCount: todayEntries.length,
    templates,
    historyDays: coachingHistoryDays,
    todayDayId: todayKey,
    engineOutput: todayEngineOutput,
  }), [coachingHistoryDays, targetState.active, templates, todayEngineOutput, todayEntries.length, todayKey, todayTotals]);
  const dashboardInsights = dashboardGuidanceModel.guidanceCards;

  useEffect(() => {
    trackBrainSurfaceSuppression('today', dashboardGuidanceModel.guidanceSuppression);
  }, [dashboardGuidanceModel.guidanceSuppression]);

  const {
    remainingCalories,
    burnedCalories,
    macroCards,
    target,
    totals,
  } = dashboardModel;
  const todaySummaryPending = Boolean(todaySummaryLoading || (!todaySummarySettled && !todayError));
  const todayEntriesPending = Boolean(todayEntriesLoading || (!todayEntriesSettled && !todayError));
  const profilePending = Boolean(
    profileLoading ||
      (!profileRecord && (profileLoadStatus === 'idle' || profileLoadStatus === 'loading'))
  );
  const targetPending = Boolean(targetLoading || targetLoadStatus === 'idle' || targetLoadStatus === 'loading');
  const visibleHeroMacroCards = macroCards.filter((macro) => macro.key !== 'kcal');
  const heroTargetReady = Boolean(
    Number(target?.kcal || 0) > 0 &&
      visibleHeroMacroCards.length >= 3 &&
      visibleHeroMacroCards.every((macro) => Number(macro?.target || 0) > 0)
  );
  const todayHeroPending = Boolean(todaySummaryPending || profilePending || targetPending || !heroTargetReady);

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

  useEffect(() => {
    if (!todayError) return;

    const normalizedTodayError = resolveFeedbackMessage(todayError);
    if (normalizedTodayError === feedbackToastMaster.offline.message) {
      clearTodayError();
      return;
    }

    showFeedbackToast({
      variant: 'error',
      message: normalizedTodayError,
      persistent: true,
      dismissible: true,
      onDismiss: clearTodayError,
    });
  }, [clearTodayError, showFeedbackToast, todayError]);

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
          ? feedbackToastMaster.favoriteAdded.message
          : feedbackToastMaster.favoriteRemoved.message
        : feedbackToastMaster.favoriteUpdateFailed.message,
    });
  }

  return (
    <section className={screenStyles.page}>
      <div className={styles.sections}>
        <TodayMobileSummary
          totals={totals}
          target={target}
          remainingCalories={remainingCalories}
          macroCards={macroCards}
          pending={todayHeroPending}
          onAddFood={onAddFood}
        />
        <div className={styles.desktopHero}><TodaySummaryHeroCard
          loggedCalories={totals.kcal}
          remainingCalories={remainingCalories}
          targetCalories={target.kcal}
          burnedCalories={burnedCalories}
          macroCards={macroCards}
          loading={todayHeroPending}
        /></div>

        <div className={styles.followUpContent}>
          <TodayGuidanceCard
            insights={dashboardInsights}
            emptyTitle="No today guidance yet"
          />

          <section className={styles.mealSection} aria-label="Logged foods by meal">
            <div className={styles.mealGrid} aria-busy={todayEntriesPending}>
              {mealCategoryGroups.map((mealGroup) => (
                <MealCategoryLogCard
                  key={mealGroup.key}
                  mealGroup={mealGroup}
                  loading={todayEntriesPending}
                  deleteAction={deleteAction}
                  templatesById={templatesById}
                  onTemplateFavoriteToggle={handleTemplateFavoriteToggle}
                  onDeleteEntry={handleDeleteEntry}
                />
              ))}
            </div>
          </section>
        </div>
        <AdPlacement placementKey="dashboardMain" />
      </div>
    </section>
  );
}
