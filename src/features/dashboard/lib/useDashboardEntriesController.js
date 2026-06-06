import { useEffect, useMemo } from 'react';

import useDeferredRemovalAction from '../../../lib/hooks/useDeferredRemovalAction';
import { feedbackToastMaster } from '../../../stores/uiStore.helpers';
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
}) {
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

  const sortedTodayEntries = useMemo(
    () =>
      [...todayEntries].sort((left, right) => {
        const leftTime = getDateTime(left?.loggedAt);
        const rightTime = getDateTime(right?.loggedAt);
        return rightTime - leftTime;
      }),
    [todayEntries]
  );

  const deleteAction = useDeferredRemovalAction({
    items: sortedTodayEntries,
    successVisibilityMs: 320,
    errorVisibilityMs: 900,
  });

  async function handleDeleteEntry(entry, index) {
    if (!entry?.id) return;
    const started = deleteAction.begin(entry, index);
    if (!started) return;

    const removedEntryId = await removeDayEntry(userId, entry);

    if (removedEntryId) {
      deleteAction.succeed(() => {
        resolveFeedback({ variant: 'success', message: feedbackToastMaster.entryDeleted.message });
      });
      return;
    }

    deleteAction.fail(() => {
      resolveFeedback({ variant: 'error', message: feedbackToastMaster.deleteFailed.message });
    });
    clearTodayError();
  }

  return {
    sortedTodayEntries,
    deleteAction,
    handleDeleteEntry,
  };
}
