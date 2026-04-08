import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Minus } from 'lucide-react';

import Card from '../../components/ui/Card';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import EmptyState from '../../components/ui/EmptyState';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import AsyncIconActionButton from '../../components/ui/AsyncIconActionButton';
import InlineNotice from '../../components/ui/InlineNotice';
import AdSlot from '../../components/ads/AdSlot';
import HighlightsSection from './components/HighlightsSection';
import EngineSmartInsightsList from '../../components/ui/EngineSmartInsightsList';
import HeroSection from './components/HeroSection';
import CaloriesHeroCard from './components/hero/CaloriesHeroCard';
import MacroAdherenceHeroCard from './components/hero/MacroAdherenceHeroCard';
import CalorieHistoryHeroCard from './components/hero/CalorieHistoryHeroCard';
import MacroTrendHeroCard from './components/hero/MacroTrendHeroCard';
import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionEyebrowTextStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { SectionLoadingState } from '../../components/ui/SectionState';
import useDeferredRemovalAction from '../../lib/hooks/useDeferredRemovalAction';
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
  useRefreshTodayLogAction,
} from '../../stores/dailyLogStore.selectors';
import {
  useDashboardHeroWidgets,
  useDashboardLogExpanded,
  useResolveFeedbackAction,
  useSetDashboardLogExpandedAction,
} from '../../stores/uiStore.selectors';
import { addDaysToDayKey, getTodayKey } from '../../lib/utils/date';
import { isAutoLoggedEntry } from '../../domain/dailyLogs';
import { getDashboardScreenModel } from './lib/dashboardViewModel';
import { buildTodayGuidanceCards } from './lib/todayGuidance';
import { HERO_WIDGET_IDS } from './lib/heroWidgets';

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

  const activeHeroWidgetIds = useDashboardHeroWidgets();
  const templates = useTemplates();
  const refreshTodayLog = useRefreshTodayLogAction();

  const [logSortOrder, setLogSortOrder] = useState('desc');
  const previousEntryCountRef = useRef(todayEntries.length);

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
  }), [targetState.active, templates, todayEntries.length, todayTotals]);

  const { todayCount, remainingCalories, heroMetrics } = dashboardModel;

  useEffect(() => {
    if (!user?.uid) return;
    refreshTodayLog(user.uid);
  }, [refreshTodayLog, user?.uid]);

  useEffect(() => {
    if (!user?.uid) return;
    // Compute the user's local 7-day window so the query is anchored to
    // their local date — not UTC. A plain limit(7) would return the 7 most
    // recently-logged docs by Firestore doc ID order, which can drift from
    // the chart's local-time window in timezones ahead of UTC (e.g. Dubai).
    const todayKey = getTodayKey();
    const startDayKey = addDaysToDayKey(todayKey, -6);
    loadHistoryDays(user.uid, 7, { force: true, startDayKey, endDayKey: todayKey });
  }, [loadHistoryDays, user?.uid]);

  useEffect(() => {
    const previousCount = previousEntryCountRef.current;
    if (todayEntries.length > previousCount) setDashboardLogExpanded(true);
    previousEntryCountRef.current = todayEntries.length;
  }, [setDashboardLogExpanded, todayEntries.length]);

  const sortedTodayEntries = useMemo(() => {
    return [...todayEntries].sort((left, right) => {
      const leftTime = getDateTime(left?.loggedAt);
      const rightTime = getDateTime(right?.loggedAt);
      return logSortOrder === 'asc' ? leftTime - rightTime : rightTime - leftTime;
    });
  }, [logSortOrder, todayEntries]);

  const deleteAction = useDeferredRemovalAction({ items: sortedTodayEntries });

  async function handleDeleteEntry(entry, index) {
    if (!entry?.id) return;
    const started = deleteAction.begin(entry, index);
    if (!started) return;

    const removedEntryId = await removeDayEntry(user?.uid, entry);

    if (removedEntryId) {
      deleteAction.succeed(() => {
        resolveFeedback({ variant: 'success', message: 'Entry deleted' });
      });
      return;
    }

    deleteAction.fail();
    clearTodayError();
    resolveFeedback({ variant: 'error', message: 'Delete failed' });
  }

  // Build the hero widgets array driven by activeHeroWidgetIds from uiStore
  const heroWidgets = useMemo(() => {
    return activeHeroWidgetIds
      .map((id) => {
        if (id === HERO_WIDGET_IDS.CALORIES) {
          return {
            key: 'calories',
            node: (
              <CaloriesHeroCard
                remainingCalories={remainingCalories}
                heroMetrics={heroMetrics}
                actualKcal={todayTotals?.kcal}
                targetKcal={targetState.active?.kcal}
                historyDays={historyDays}
                loading={todaySummaryLoading}
              />
            ),
          };
        }

        if (id === HERO_WIDGET_IDS.MACRO_ADHERENCE) {
          return {
            key: 'macro_adherence',
            node: (
              <MacroAdherenceHeroCard
                actualProtein={todayTotals?.proteinG}
                actualCarbs={todayTotals?.carbsG}
                actualFat={todayTotals?.fatG}
                targetProtein={targetState.active?.proteinG}
                targetCarbs={targetState.active?.carbsG}
                targetFat={targetState.active?.fatG}
              />
            ),
          };
        }

        if (id === HERO_WIDGET_IDS.CALORIE_HISTORY) {
          return {
            key: 'calorie_history',
            node: (
              <CalorieHistoryHeroCard
                historyDays={historyDays}
                targetKcal={targetState.active?.kcal}
              />
            ),
          };
        }

        if (id === HERO_WIDGET_IDS.MACRO_TREND) {
          return {
            key: 'macro_trend',
            node: (
              <MacroTrendHeroCard
                historyDays={historyDays}
              />
            ),
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [
    activeHeroWidgetIds,
    remainingCalories,
    heroMetrics,
    todayTotals,
    targetState,
    todaySummaryLoading,
    historyDays,
  ]);

  const LogSortIcon = ArrowUpDown;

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

        {/* ENTRIES section */}
        <div style={entriesSectionStyle}>
          <div style={sectionEyebrowTextStyle}>ENTRIES</div>

          <Card variant="subtle" padding="0" style={logCardStyle}>
            <DropdownSectionHeader
              title="Logs"
              count={todayCount}
              expanded={logExpanded}
              onToggle={() => setDashboardLogExpanded(!logExpanded)}
              actions={[
                {
                  key: 'sort-logs',
                  icon: LogSortIcon,
                  onClick: () =>
                    setLogSortOrder((current) =>
                      current === 'desc' ? 'asc' : 'desc'
                    ),
                  title:
                    logSortOrder === 'desc'
                      ? 'Sort oldest first'
                      : 'Sort newest first',
                },
              ]}
            />

            {logExpanded ? <div style={logDividerStyle} /> : null}

            {logExpanded ? (
              <div style={logBodyStyle}>
                {todayEntriesLoading ? (
                  <SectionLoadingState label="Loading logs..." />
                ) : sortedTodayEntries.length === 0 ? (
                  <EmptyState title="No logs yet" description="Use Quick Log." />
                ) : (
                  <div style={entriesListStyle}>
                    {deleteAction.visibleItems.map((entry, index) => (
                      <FoodEntryRow
                        key={entry.id}
                        compact
                        name={entry.templateName}
                        category={entry.category}
                        loggedAt={entry.loggedAt}
                        proteinG={entry.proteinG}
                        carbsG={entry.carbsG}
                        fatG={entry.fatG}
                        kcal={entry.kcal}
                        servings={entry.servings}
                        leadingIndicator={
                          isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                        }
                        swipeAction={() => handleDeleteEntry(entry, index)}
                        swipeActionLabel="Delete"
                        swipeActionAriaLabel="Delete entry"
                        action={
                          <AsyncIconActionButton
                            state={
                              deleteAction.activeKey === entry.id
                                ? deleteAction.state
                                : 'idle'
                            }
                            idleIcon={Minus}
                            onClick={() => handleDeleteEntry(entry, index)}
                            idleTitle="Delete entry"
                            loadingTitle="Deleting…"
                            successTitle="Deleted"
                            size={14}
                            strokeWidth={2.2}
                            disabled={
                              deleteAction.activeKey !== '' &&
                              deleteAction.activeKey !== entry.id
                            }
                          />
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </section>
  );
}

// ─── Timestamp normaliser ─────────────────────────────────────────────────────

function getDateTime(value) {
  if (!value) return 0;
  if (typeof value?.toDate === 'function') return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'object' && typeof value.seconds === 'number') {
    return value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1000000);
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  }
  return 0;
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const dismissButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  fontSize: 'var(--font-label)',
  fontWeight: 500,
  padding: 0,
};

const entriesSectionStyle = {
  display: 'grid',
  gap: 10,
};

const logCardStyle = {
  overflow: 'hidden',
};

const logDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const logBodyStyle = {
  padding: '12px',
  display: 'grid',
  gap: 'var(--space-3)',
};

const entriesListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};
