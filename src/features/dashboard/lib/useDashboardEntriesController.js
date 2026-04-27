import { useEffect, useMemo, useRef, useState } from 'react';

import useDeferredRemovalAction from '../../../lib/hooks/useDeferredRemovalAction';
import { addDaysToDayKey, getTodayKey } from '../../../lib/utils/date';
import { getDateTime } from './dashboardScreen.utils';

export default function useDashboardEntriesController({
  userId = '',
  historyDays = [],
  todayEntries = [],
  removeDayEntry,
  clearTodayError,
  resolveFeedback,
  loadHistoryDays,
  logExpanded,
  setDashboardLogExpanded,
}) {
  const [logSortOrder, setLogSortOrder] = useState('desc');
  const previousEntryCountRef = useRef(todayEntries.length);

  useEffect(() => {
    if (!userId) return undefined;

    const todayKey = getTodayKey();
    const startDayKey = addDaysToDayKey(todayKey, -6);
    const hasRecentData = historyDays.some(
      (day) => day?.dayId === todayKey || day?.dayId === startDayKey
    );

    if (hasRecentData) {
      return undefined;
    }

    const schedulePrefetch = () => {
      loadHistoryDays(userId, 7, { startDayKey, endDayKey: todayKey });
    };

    if (
      typeof window !== 'undefined' &&
      typeof window.requestIdleCallback === 'function'
    ) {
      const idleHandle = window.requestIdleCallback(schedulePrefetch, {
        timeout: 1400,
      });
      return () => window.cancelIdleCallback?.(idleHandle);
    }

    const timeoutHandle = window.setTimeout(schedulePrefetch, 700);
    return () => window.clearTimeout(timeoutHandle);
  }, [historyDays, loadHistoryDays, userId]);

  useEffect(() => {
    const previousCount = previousEntryCountRef.current;
    if (todayEntries.length > previousCount) {
      setDashboardLogExpanded(true);
    }
    previousEntryCountRef.current = todayEntries.length;
  }, [setDashboardLogExpanded, todayEntries.length]);

  const sortedTodayEntries = useMemo(
    () =>
      [...todayEntries].sort((left, right) => {
        const leftTime = getDateTime(left?.loggedAt);
        const rightTime = getDateTime(right?.loggedAt);
        return logSortOrder === 'asc' ? leftTime - rightTime : rightTime - leftTime;
      }),
    [logSortOrder, todayEntries]
  );

  const deleteAction = useDeferredRemovalAction({ items: sortedTodayEntries });

  async function handleDeleteEntry(entry, index) {
    if (!entry?.id) return;
    const started = deleteAction.begin(entry, index);
    if (!started) return;

    const removedEntryId = await removeDayEntry(userId, entry);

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

  return {
    logExpanded,
    logSortOrder,
    setLogSortOrder,
    sortedTodayEntries,
    deleteAction,
    handleDeleteEntry,
    toggleExpanded: () => setDashboardLogExpanded(!logExpanded),
    toggleSortOrder: () =>
      setLogSortOrder((current) => (current === 'desc' ? 'asc' : 'desc')),
  };
}
