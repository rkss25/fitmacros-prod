import { useMemo } from 'react';
import InlineNotice from '../../components/ui/InlineNotice';
import AdSlot from '../../components/ads/AdSlot';
import HighlightsSection from './components/HighlightsSection';
import EngineSmartInsightsList from '../../components/ui/EngineSmartInsightsList';
import HeroSection from './components/HeroSection';
import DashboardEntriesSection from './components/DashboardEntriesSection';
import CaloriesHeroCard from './components/hero/CaloriesHeroCard';
import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useTemplates } from '../../stores/templateStore.selectors';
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
  useDashboardLogExpanded,
  useResolveFeedbackAction,
  useSetDashboardLogExpandedAction,
} from '../../stores/uiStore.selectors';
import { getTodayKey } from '../../lib/utils/date';
import { getDashboardScreenModel } from './lib/dashboardViewModel';
import { buildTodayGuidanceCards } from './lib/todayGuidance';
import useDashboardEntriesController from './lib/useDashboardEntriesController';
import { dismissButtonStyle } from './lib/dashboardScreen.utils';

export default function DashboardScreen() {
  const logExpanded = useDashboardLogExpanded();
  const setDashboardLogExpanded = useSetDashboardLogExpandedAction();

  const user = useAuthUser();
  const targetState = useEngineTargetState();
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

  const dashboardModel = getDashboardScreenModel({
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

  const { todayCount, remainingCalories, heroMetrics } = dashboardModel;


  const {
    logSortOrder,
    sortedTodayEntries,
    deleteAction,
    handleDeleteEntry,
    toggleExpanded,
    toggleSortOrder,
  } = useDashboardEntriesController({
    userId: user?.uid || '',
    historyDays,
    todayEntries,
    removeDayEntry,
    clearTodayError,
    resolveFeedback,
    loadHistoryDays,
    logExpanded,
    setDashboardLogExpanded,
  });

  const heroWidgets = useMemo(() => [
    {
      key: 'calories',
      node: (
        <CaloriesHeroCard
          remainingCalories={remainingCalories}
          heroMetrics={heroMetrics}
          actualKcal={todayTotals?.kcal}
          targetKcal={targetState.active?.kcal}
          historyDays={historyDays}
        />
      ),
    },
  ], [
    remainingCalories,
    heroMetrics,
    todayTotals,
    targetState,
    historyDays,
  ]);

  return (
    <section style={pageLayoutStyle}>
      {todayError ? (
        <InlineNotice
          variant="error"
          style={inlineNoticeInsetStyle}
          actions={
            <button
              type="button"
              onClick={clearTodayError}
              data-no-press="true"
              style={dismissButtonStyle}
            >
              Dismiss
            </button>
          }
        >
          {todayError}
        </InlineNotice>
      ) : null}

      <div style={sectionsLayoutStyle}>
        {/* OVERVIEW section — label + Customize live inside HeroSection */}
        <HeroSection widgets={heroWidgets} />

        {/* HIGHLIGHTS section — label lives inside HighlightsSection */}
        <HighlightsSection
          todayTotals={todayTotals}
          activeTarget={targetState.active}
        />

        <EngineSmartInsightsList
          label="GUIDANCE"
          insights={dashboardInsights}
          emptyTitle="No today guidance yet"
          emptyDescription="Log food today to get a practical next-step read for the rest of the day."
          hideWhenEmpty={false}
          grouped
          defaultExpanded
        />

        <AdSlot placementKey="dashboardMain" />

        <DashboardEntriesSection
          todayCount={todayCount}
          logExpanded={logExpanded}
          onToggleExpanded={toggleExpanded}
          logSortOrder={logSortOrder}
          onToggleSortOrder={toggleSortOrder}
          todayEntriesLoading={todayEntriesLoading}
          sortedTodayEntries={sortedTodayEntries}
          deleteAction={deleteAction}
          onDeleteEntry={handleDeleteEntry}
        />
      </div>
    </section>
  );
}

