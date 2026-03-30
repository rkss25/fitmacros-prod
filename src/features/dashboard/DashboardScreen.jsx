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
import HeroSection from './components/HeroSection';
import CaloriesHeroCard from './components/hero/CaloriesHeroCard';
import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import { SectionLoadingState } from '../../components/ui/SectionState';
import useDeferredRemovalAction from '../../lib/hooks/useDeferredRemovalAction';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useActiveTarget } from '../../stores/targetStore.selectors';
import {
  useClearTodayErrorAction,
  useRemoveDayEntryAction,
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
import { isAutoLoggedEntry } from '../../domain/dailyLogs';
import { getDashboardScreenModel } from './lib/dashboardViewModel';

export default function DashboardScreen() {
  const logExpanded = useDashboardLogExpanded();
  const setDashboardLogExpanded = useSetDashboardLogExpandedAction();

  const user = useAuthUser();
  const activeTarget = useActiveTarget();
  const resolveFeedback = useResolveFeedbackAction();

  const todayTotals = useTodayTotals();
  const todayEntries = useTodayEntries();
  const todaySummaryLoading = useTodaySummaryLoading();
  const todayEntriesLoading = useTodayEntriesLoading();
  const todayError = useTodayError();

  const clearTodayError = useClearTodayErrorAction();
  const removeDayEntry = useRemoveDayEntryAction();

  const [logSortOrder, setLogSortOrder] = useState('desc');
  const previousEntryCountRef = useRef(todayEntries.length);

  const dashboardModel = getDashboardScreenModel({
    todayTotals,
    activeTarget,
    todayEntriesCount: todayEntries.length,
  });

  const { todayCount, remainingCalories, heroMetrics } = dashboardModel;


  useEffect(() => {
    const previousCount = previousEntryCountRef.current;

    if (todayEntries.length > previousCount) {
      setDashboardLogExpanded(true);
    }

    previousEntryCountRef.current = todayEntries.length;
  }, [setDashboardLogExpanded, todayEntries.length]);




  const sortedTodayEntries = useMemo(() => {
    return [...todayEntries].sort((left, right) => {
      const leftTime = getDateTime(left?.loggedAt);
      const rightTime = getDateTime(right?.loggedAt);

      if (logSortOrder === 'asc') {
        return leftTime - rightTime;
      }

      return rightTime - leftTime;
    });
  }, [logSortOrder, todayEntries]);

  const deleteAction = useDeferredRemovalAction({
    items: sortedTodayEntries,
  });

  async function handleDeleteEntry(entry, index) {
    if (!entry?.id) {
      return;
    }

    const started = deleteAction.begin(entry, index);
    if (!started) {
      return;
    }

    const removedEntryId = await removeDayEntry(user?.uid, entry);

    if (removedEntryId) {
      deleteAction.succeed(() => {
        resolveFeedback({
          variant: 'success',
          message: 'Entry deleted',
        });
      });
      return;
    }

    deleteAction.fail();
    clearTodayError();
    resolveFeedback({
      variant: 'error',
      message: 'Delete failed',
    });
  }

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
        <HeroSection
          widgets={[
            {
              key: 'calories',
              node: (
                <CaloriesHeroCard
                  remainingCalories={remainingCalories}
                  heroMetrics={heroMetrics}
                  actualKcal={todayTotals?.kcal}
                  targetKcal={activeTarget?.kcal}
                  loading={todaySummaryLoading}
                />
              ),
            },
          ]}
        />

        <HighlightsSection
          todayTotals={todayTotals}
          activeTarget={activeTarget}
        />

        <AdSlot placementKey="dashboardMain" />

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
    </section>
  );
}

function getDateTime(value) {
  if (!value) {
    return 0;
  }

  if (typeof value?.toDate === 'function') {
    return value.toDate().getTime();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const seconds = value.seconds * 1000;
    const nanos = Math.floor((value.nanoseconds || 0) / 1000000);
    return seconds + nanos;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  }

  return 0;
}

const dismissButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  fontSize: 'var(--font-label)',
  fontWeight: 500,
  padding: 0,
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

const sectionHeaderTrailingStyle = {
  display: 'inline-flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-end',
  minHeight: '100%',
  flexShrink: 0,
};

// FILE: /src/features/dashboard/DashboardScreen.jsx
