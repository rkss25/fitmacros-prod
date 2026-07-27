import { getTodayKey } from '../lib/utils/date';
import { useDailyLogStore } from './dailyLogStore';

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_TOTALS = Object.freeze({
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
  kcal: 0,
});

function getEntries(value) {
  return Array.isArray(value) ? value : EMPTY_ARRAY;
}

function getHistoryMap(value) {
  return value && typeof value === 'object' ? value : EMPTY_OBJECT;
}

function getTotals(summary) {
  return summary?.totals || EMPTY_TOTALS;
}

function isCurrentDaySummary(summary, dayKey) {
  return Boolean(summary?.dayId && summary.dayId === dayKey);
}

function hasTodaySummarySettled(state, dayKey) {
  return Boolean(
    state.daySummaryLastFetchedAtByDay?.[dayKey] ||
      isCurrentDaySummary(state.todaySummary, dayKey) ||
      state.todayError
  );
}

function hasTodayEntriesSettled(state, dayKey) {
  return Boolean(
    state.dayEntriesLastFetchedAtByDay?.[dayKey] ||
      state.todayError
  );
}

function hasTodayDataSettled(state, dayKey = getTodayKey()) {
  return hasTodaySummarySettled(state, dayKey) && hasTodayEntriesSettled(state, dayKey);
}

/*
PURE SELECTORS
These allow reading derived state without subscribing to the store.
*/

export function selectTodaySummary() {
  const state = useDailyLogStore.getState();
  return state.todaySummary || null;
}

export function selectTodayEntries() {
  const state = useDailyLogStore.getState();
  return getEntries(state.todayEntries);
}

export function selectTodayDataSettled(dayKey = getTodayKey()) {
  return hasTodayDataSettled(useDailyLogStore.getState(), dayKey);
}

export function selectSelectedDaySummary() {
  const state = useDailyLogStore.getState();
  return state.daySummary || null;
}

export function selectSelectedDayEntries() {
  const state = useDailyLogStore.getState();
  return getEntries(state.dayEntries);
}

export function selectSelectedDayId() {
  const state = useDailyLogStore.getState();
  return state.selectedDayId;
}

export function selectIsTodaySelected() {
  const state = useDailyLogStore.getState();
  return state.selectedDayId === getTodayKey();
}

export function selectCoachingHistoryDays() {
  const state = useDailyLogStore.getState();
  return getEntries(state.coachingHistoryDays);
}

export function selectCoachingHistoryRange() {
  const state = useDailyLogStore.getState();
  return state.coachingHistoryRange || null;
}

export function selectHistoryDays() {
  const state = useDailyLogStore.getState();
  return getEntries(state.historyDays);
}

export function selectHistoryDay(dayId) {
  const state = useDailyLogStore.getState();
  return (
    getEntries(state.historyDays).find((item) => item.dayId === dayId) || null
  );
}

export function selectHistoryEntries(dayId) {
  if (!dayId) {
    return EMPTY_ARRAY;
  }

  const state = useDailyLogStore.getState();
  const historyEntriesByDay = getHistoryMap(state.historyEntriesByDay);
  return getEntries(historyEntriesByDay[dayId]);
}

export function selectHistoryEntriesByDay() {
  const state = useDailyLogStore.getState();
  return getHistoryMap(state.historyEntriesByDay);
}

export function selectHistoryLoading() {
  const state = useDailyLogStore.getState();
  return Boolean(state.historyLoading);
}

export function selectHistoryLoadingMore() {
  const state = useDailyLogStore.getState();
  return Boolean(state.historyLoadingMore);
}

export function selectHistoryHasMore() {
  const state = useDailyLogStore.getState();
  return Boolean(state.historyHasMore);
}

export function selectHistoryRequestKey() {
  const state = useDailyLogStore.getState();
  return state.historyRequestKey || '';
}

export function selectHistoryError() {
  const state = useDailyLogStore.getState();
  return state.historyError || '';
}

export function selectHistoryEntriesLoadingByDay() {
  const state = useDailyLogStore.getState();
  return getHistoryMap(state.historyEntriesLoadingByDay);
}

export function selectHistoryEntriesLoading(dayId) {
  if (!dayId) {
    return false;
  }

  const state = useDailyLogStore.getState();
  const historyEntriesLoadingByDay = getHistoryMap(
    state.historyEntriesLoadingByDay
  );
  return Boolean(historyEntriesLoadingByDay[dayId]);
}

export function selectTodaySummaryLoading() {
  const state = useDailyLogStore.getState();
  return Boolean(state.todaySummaryLoading);
}

export function selectTodayEntriesLoading() {
  const state = useDailyLogStore.getState();
  return Boolean(state.todayEntriesLoading);
}

export function selectTodayError() {
  const state = useDailyLogStore.getState();
  return state.todayError || '';
}

export function selectEntryDeleting() {
  const state = useDailyLogStore.getState();
  return Boolean(state.entryDeleting);
}

export function selectActiveDeleteEntryId() {
  const state = useDailyLogStore.getState();
  return state.activeDeleteEntryId || '';
}

export function selectEntryLogging() {
  const state = useDailyLogStore.getState();
  return Boolean(state.entryLogging);
}

export function selectIsDayEmpty(dayId) {
  const state = useDailyLogStore.getState();
  const historyEntriesByDay = getHistoryMap(state.historyEntriesByDay);

  const entries =
    getEntries(historyEntriesByDay[dayId]) ||
    (dayId === state.selectedDayId
      ? getEntries(state.dayEntries)
      : EMPTY_ARRAY);

  return entries.length === 0;
}

export function selectIsSelectedDayEmpty() {
  const state = useDailyLogStore.getState();
  const dayId = state.selectedDayId;
  const historyEntriesByDay = getHistoryMap(state.historyEntriesByDay);
  const entries = getEntries(historyEntriesByDay[dayId] || state.dayEntries);

  return entries.length === 0;
}

export function selectTodayTotals() {
  const summary = selectTodaySummary();
  return getTotals(summary);
}

export function selectSelectedDayTotals() {
  const summary = selectSelectedDaySummary();
  return getTotals(summary);
}

export function selectLogFromTemplateAction() {
  return useDailyLogStore.getState().logFromTemplate;
}

export function selectLogCustomEntryAction() {
  return useDailyLogStore.getState().logCustomEntry;
}

export function selectDeleteEntryAction() {
  return useDailyLogStore.getState().deleteEntry;
}

export function selectLoadDaySummaryAction() {
  return useDailyLogStore.getState().loadDaySummary;
}

export function selectLoadDayEntriesAction() {
  return useDailyLogStore.getState().loadDayEntries;
}

export function selectLoadCoachingHistoryDaysAction() {
  return useDailyLogStore.getState().loadCoachingHistoryDays;
}

export function selectLoadHistoryDaysAction() {
  return useDailyLogStore.getState().loadHistoryDays;
}

export function selectLoadMoreHistoryDaysAction() {
  return useDailyLogStore.getState().loadMoreHistoryDays;
}

export function selectLoadHistoryEntriesAction() {
  return useDailyLogStore.getState().loadHistoryEntries;
}


export function selectRefreshTodayLogAction() {
  return useDailyLogStore.getState().refreshTodayLog;
}

export function selectSetSelectedDayIdAction() {
  return useDailyLogStore.getState().setSelectedDayId;
}

export function selectClearTodayErrorAction() {
  return useDailyLogStore.getState().clearTodayError;
}

export function selectClearHistoryErrorAction() {
  return useDailyLogStore.getState().clearHistoryError;
}

export function selectRemoveDayEntryAction() {
  return useDailyLogStore.getState().removeDayEntry;
}

export function selectSaveDayAdjustmentAction() {
  return useDailyLogStore.getState().saveDayAdjustment;
}

/*
REACTIVE HOOK SELECTORS
These subscribe components only to specific store slices.
*/

export function useTodaySummary() {
  return useDailyLogStore((state) => state.todaySummary);
}

export function useTodayEntries() {
  return useDailyLogStore((state) => getEntries(state.todayEntries));
}

export function useTodayDataSettled() {
  return useDailyLogStore((state) => hasTodayDataSettled(state));
}

export function useTodaySummarySettled() {
  return useDailyLogStore((state) => hasTodaySummarySettled(state, getTodayKey()));
}

export function useTodayEntriesSettled() {
  return useDailyLogStore((state) => hasTodayEntriesSettled(state, getTodayKey()));
}

export function useSelectedDaySummary() {
  return useDailyLogStore((state) => state.daySummary);
}

export function useSelectedDayEntries() {
  return useDailyLogStore((state) => getEntries(state.dayEntries));
}

export function useSelectedDayId() {
  return useDailyLogStore((state) => state.selectedDayId);
}

export function useCoachingHistoryDays() {
  return useDailyLogStore((state) => getEntries(state.coachingHistoryDays));
}

export function useCoachingHistoryRange() {
  return useDailyLogStore((state) => state.coachingHistoryRange || null);
}

export function useCoachingHistoryDaysForUser(userId = '') {
  return useDailyLogStore((state) => (
    userId && state.coachingHistoryUserId === userId
      ? getEntries(state.coachingHistoryDays)
      : []
  ));
}

export function useCoachingHistoryLoaded() {
  return useDailyLogStore((state) => Boolean(state.coachingHistoryLoaded));
}

export function useCoachingHistoryUserId() {
  return useDailyLogStore((state) => String(state.coachingHistoryUserId || ''));
}

export function useCoachingHistoryLoading() {
  return useDailyLogStore((state) => Boolean(state.coachingHistoryLoading));
}

export function useHistoryDays() {
  return useDailyLogStore((state) => getEntries(state.historyDays));
}

export function useHistoryDay(dayId) {
  return useDailyLogStore(
    (state) =>
      getEntries(state.historyDays).find((item) => item.dayId === dayId) || null
  );
}

export function useHistoryEntries(dayId) {
  return useDailyLogStore((state) => {
    if (!dayId) {
      return EMPTY_ARRAY;
    }

    const historyEntriesByDay = getHistoryMap(state.historyEntriesByDay);
    return getEntries(historyEntriesByDay[dayId]);
  });
}

export function useHistoryEntriesByDay() {
  return useDailyLogStore((state) => getHistoryMap(state.historyEntriesByDay));
}

export function useHistoryLoading() {
  return useDailyLogStore((state) => Boolean(state.historyLoading));
}

export function useHistoryLoadingMore() {
  return useDailyLogStore((state) => Boolean(state.historyLoadingMore));
}

export function useHistoryHasMore() {
  return useDailyLogStore((state) => Boolean(state.historyHasMore));
}

export function useHistoryRequestKey() {
  return useDailyLogStore((state) => state.historyRequestKey || '');
}

export function useHistoryError() {
  return useDailyLogStore((state) => state.historyError || '');
}

export function useHistoryEntriesLoadingByDay() {
  return useDailyLogStore((state) =>
    getHistoryMap(state.historyEntriesLoadingByDay)
  );
}

export function useHistoryEntriesLoading(dayId) {
  return useDailyLogStore((state) => {
    if (!dayId) {
      return false;
    }

    const historyEntriesLoadingByDay = getHistoryMap(
      state.historyEntriesLoadingByDay
    );
    return Boolean(historyEntriesLoadingByDay[dayId]);
  });
}

export function useTodayTotals() {
  return useDailyLogStore((state) => getTotals(state.todaySummary));
}

export function useSelectedDayTotals() {
  return useDailyLogStore((state) => getTotals(state.daySummary));
}

export function useIsTodaySelected() {
  return useDailyLogStore((state) => state.selectedDayId === getTodayKey());
}

export function useTodaySummaryLoading() {
  return useDailyLogStore((state) => Boolean(state.todaySummaryLoading));
}

export function useTodayEntriesLoading() {
  return useDailyLogStore((state) => Boolean(state.todayEntriesLoading));
}

export function useTodayError() {
  return useDailyLogStore((state) => state.todayError || '');
}

export function useEntryDeleting() {
  return useDailyLogStore((state) => Boolean(state.entryDeleting));
}

export function useActiveDeleteEntryId() {
  return useDailyLogStore((state) => state.activeDeleteEntryId || '');
}

export function useEntryLogging() {
  return useDailyLogStore((state) => Boolean(state.entryLogging));
}

export function useLogFromTemplateAction() {
  return useDailyLogStore((state) => state.logFromTemplate);
}

export function useLogCustomEntryAction() {
  return useDailyLogStore((state) => state.logCustomEntry);
}

export function useDeleteEntryAction() {
  return useDailyLogStore((state) => state.deleteEntry);
}

export function useLoadDaySummaryAction() {
  return useDailyLogStore((state) => state.loadDaySummary);
}

export function useLoadDayEntriesAction() {
  return useDailyLogStore((state) => state.loadDayEntries);
}

export function useLoadCoachingHistoryDaysAction() {
  return useDailyLogStore((state) => state.loadCoachingHistoryDays);
}

export function useLoadHistoryDaysAction() {
  return useDailyLogStore((state) => state.loadHistoryDays);
}

export function useLoadMoreHistoryDaysAction() {
  return useDailyLogStore((state) => state.loadMoreHistoryDays);
}

export function useLoadHistoryEntriesAction() {
  return useDailyLogStore((state) => state.loadHistoryEntries);
}

export function useSetSelectedDayIdAction() {
  return useDailyLogStore((state) => state.setSelectedDayId);
}

export function useClearTodayErrorAction() {
  return useDailyLogStore((state) => state.clearTodayError);
}

export function useClearHistoryErrorAction() {
  return useDailyLogStore((state) => state.clearHistoryError);
}

export function useRemoveDayEntryAction() {
  return useDailyLogStore((state) => state.removeDayEntry);
}

export function useSaveDayAdjustmentAction() {
  return useDailyLogStore((state) => state.saveDayAdjustment);
}

// FILE: /src/stores/dailyLogStore.selectors.js

export function useClearDailyLogAction() {
  return useDailyLogStore((state) => state.clearDailyLog);
}

export function useRefreshTodayLogAction() {
  return useDailyLogStore((state) => state.refreshTodayLog);
}
