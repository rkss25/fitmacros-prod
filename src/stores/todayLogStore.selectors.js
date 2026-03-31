import { getTodayKey } from '../lib/utils/date';
import { useTodayLogStore } from './todayLogStore';

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_TOTALS = Object.freeze({ proteinG: 0, carbsG: 0, fatG: 0, kcal: 0 });

function getEntries(value) {
  return Array.isArray(value) ? value : EMPTY_ARRAY;
}

function getTotals(summary) {
  return summary?.totals || EMPTY_TOTALS;
}

export function selectTodaySummary() {
  return useTodayLogStore.getState().todaySummary || null;
}

export function selectTodayEntries() {
  return getEntries(useTodayLogStore.getState().todayEntries);
}

export function selectSelectedDaySummary() {
  return useTodayLogStore.getState().daySummary || null;
}

export function selectSelectedDayEntries() {
  return getEntries(useTodayLogStore.getState().dayEntries);
}

export function selectSelectedDayId() {
  return useTodayLogStore.getState().selectedDayId;
}

export function selectIsTodaySelected() {
  return useTodayLogStore.getState().selectedDayId === getTodayKey();
}

export function selectTodaySummaryLoading() {
  return Boolean(useTodayLogStore.getState().todaySummaryLoading);
}

export function selectTodayEntriesLoading() {
  return Boolean(useTodayLogStore.getState().todayEntriesLoading);
}

export function selectTodayError() {
  return useTodayLogStore.getState().todayError || '';
}

export function selectEntryDeleting() {
  return Boolean(useTodayLogStore.getState().entryDeleting);
}

export function selectActiveDeleteEntryId() {
  return useTodayLogStore.getState().activeDeleteEntryId || '';
}

export function selectEntryLogging() {
  return Boolean(useTodayLogStore.getState().entryLogging);
}

export function selectTodayTotals() {
  return getTotals(selectTodaySummary());
}

export function selectSelectedDayTotals() {
  return getTotals(selectSelectedDaySummary());
}

export function selectLogFromTemplateAction() {
  return useTodayLogStore.getState().logFromTemplate;
}

export function selectLogCustomEntryAction() {
  return useTodayLogStore.getState().logCustomEntry;
}

export function selectDeleteEntryAction() {
  return useTodayLogStore.getState().deleteEntry;
}

export function selectLoadDaySummaryAction() {
  return useTodayLogStore.getState().loadDaySummary;
}

export function selectLoadDayEntriesAction() {
  return useTodayLogStore.getState().loadDayEntries;
}

export function selectClearTodayErrorAction() {
  return useTodayLogStore.getState().clearTodayError;
}

export function selectRemoveDayEntryAction() {
  return useTodayLogStore.getState().removeDayEntry;
}

export function selectClearDailyLogAction() {
  return useTodayLogStore.getState().clearDailyLog;
}

export function selectReconcileAutoLogsAction() {
  return useTodayLogStore.getState().reconcileAutoLogs;
}

export function useTodaySummary() { return useTodayLogStore((state) => state.todaySummary); }
export function useTodayEntries() { return useTodayLogStore((state) => getEntries(state.todayEntries)); }
export function useSelectedDaySummary() { return useTodayLogStore((state) => state.daySummary); }
export function useSelectedDayEntries() { return useTodayLogStore((state) => getEntries(state.dayEntries)); }
export function useSelectedDayId() { return useTodayLogStore((state) => state.selectedDayId); }
export function useIsTodaySelected() { return useTodayLogStore((state) => state.selectedDayId === getTodayKey()); }
export function useTodayTotals() { return useTodayLogStore((state) => getTotals(state.todaySummary)); }
export function useSelectedDayTotals() { return useTodayLogStore((state) => getTotals(state.daySummary)); }
export function useTodaySummaryLoading() { return useTodayLogStore((state) => Boolean(state.todaySummaryLoading)); }
export function useTodayEntriesLoading() { return useTodayLogStore((state) => Boolean(state.todayEntriesLoading)); }
export function useTodayError() { return useTodayLogStore((state) => state.todayError || ''); }
export function useEntryDeleting() { return useTodayLogStore((state) => Boolean(state.entryDeleting)); }
export function useActiveDeleteEntryId() { return useTodayLogStore((state) => state.activeDeleteEntryId || ''); }
export function useEntryLogging() { return useTodayLogStore((state) => Boolean(state.entryLogging)); }
export function useLogFromTemplateAction() { return useTodayLogStore((state) => state.logFromTemplate); }
export function useLogCustomEntryAction() { return useTodayLogStore((state) => state.logCustomEntry); }
export function useDeleteEntryAction() { return useTodayLogStore((state) => state.deleteEntry); }
export function useLoadDaySummaryAction() { return useTodayLogStore((state) => state.loadDaySummary); }
export function useLoadDayEntriesAction() { return useTodayLogStore((state) => state.loadDayEntries); }
export function useClearTodayErrorAction() { return useTodayLogStore((state) => state.clearTodayError); }
export function useRemoveDayEntryAction() { return useTodayLogStore((state) => state.removeDayEntry); }
export function useClearDailyLogAction() { return useTodayLogStore((state) => state.clearDailyLog); }
export function useReconcileAutoLogsAction() { return useTodayLogStore((state) => state.reconcileAutoLogs); }
