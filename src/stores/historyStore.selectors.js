import { getTodayKey } from '../lib/utils/date';
import { useHistoryStore } from './historyStore';

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_TOTALS = Object.freeze({ proteinG: 0, carbsG: 0, fatG: 0, kcal: 0 });

function getEntries(value) { return Array.isArray(value) ? value : EMPTY_ARRAY; }
function getHistoryMap(value) { return value && typeof value === 'object' ? value : EMPTY_OBJECT; }
function getTotals(summary) { return summary?.totals || EMPTY_TOTALS; }

export function selectSelectedDaySummary() { return useHistoryStore.getState().daySummary || null; }
export function selectSelectedDayEntries() { return getEntries(useHistoryStore.getState().dayEntries); }
export function selectSelectedDayId() { return useHistoryStore.getState().selectedDayId; }
export function selectIsTodaySelected() { return useHistoryStore.getState().selectedDayId === getTodayKey(); }
export function selectHistoryDays() { return getEntries(useHistoryStore.getState().historyDays); }
export function selectHistoryDay(dayId) {
  return getEntries(useHistoryStore.getState().historyDays).find((item) => item.dayId === dayId) || null;
}
export function selectHistoryEntries(dayId) {
  if (!dayId) return EMPTY_ARRAY;
  return getEntries(getHistoryMap(useHistoryStore.getState().historyEntriesByDay)[dayId]);
}
export function selectHistoryEntriesByDay() { return getHistoryMap(useHistoryStore.getState().historyEntriesByDay); }
export function selectHistoryLoading() { return Boolean(useHistoryStore.getState().historyLoading); }
export function selectHistoryLoadingMore() { return Boolean(useHistoryStore.getState().historyLoadingMore); }
export function selectHistoryHasMore() { return Boolean(useHistoryStore.getState().historyHasMore); }
export function selectHistoryRequestKey() { return useHistoryStore.getState().historyRequestKey || ''; }
export function selectHistoryError() { return useHistoryStore.getState().historyError || ''; }
export function selectHistoryEntriesLoadingByDay() { return getHistoryMap(useHistoryStore.getState().historyEntriesLoadingByDay); }
export function selectHistoryEntriesLoading(dayId) {
  if (!dayId) return false;
  return Boolean(getHistoryMap(useHistoryStore.getState().historyEntriesLoadingByDay)[dayId]);
}
export function selectIsDayEmpty(dayId) {
  const state = useHistoryStore.getState();
  const historyEntriesByDay = getHistoryMap(state.historyEntriesByDay);
  const entries = getEntries(historyEntriesByDay[dayId]) || (dayId === state.selectedDayId ? getEntries(state.dayEntries) : EMPTY_ARRAY);
  return entries.length === 0;
}
export function selectIsSelectedDayEmpty() {
  const state = useHistoryStore.getState();
  const dayId = state.selectedDayId;
  const historyEntriesByDay = getHistoryMap(state.historyEntriesByDay);
  const entries = getEntries(historyEntriesByDay[dayId] || state.dayEntries);
  return entries.length === 0;
}
export function selectSelectedDayTotals() { return getTotals(selectSelectedDaySummary()); }
export function selectDeleteEntryAction() { return useHistoryStore.getState().deleteEntry; }
export function selectLoadDaySummaryAction() { return useHistoryStore.getState().loadDaySummary; }
export function selectLoadDayEntriesAction() { return useHistoryStore.getState().loadDayEntries; }
export function selectLoadHistoryDaysAction() { return useHistoryStore.getState().loadHistoryDays; }
export function selectLoadMoreHistoryDaysAction() { return useHistoryStore.getState().loadMoreHistoryDays; }
export function selectLoadHistoryEntriesAction() { return useHistoryStore.getState().loadHistoryEntries; }
export function selectSetSelectedDayIdAction() { return useHistoryStore.getState().setSelectedDayId; }
export function selectClearHistoryErrorAction() { return useHistoryStore.getState().clearHistoryError; }
export function selectRemoveDayEntryAction() { return useHistoryStore.getState().removeDayEntry; }
export function selectSaveDayAdjustmentAction() { return useHistoryStore.getState().saveDayAdjustment; }

export function useSelectedDaySummary() { return useHistoryStore((state) => state.daySummary); }
export function useSelectedDayEntries() { return useHistoryStore((state) => getEntries(state.dayEntries)); }
export function useSelectedDayId() { return useHistoryStore((state) => state.selectedDayId); }
export function useHistoryDays() { return useHistoryStore((state) => getEntries(state.historyDays)); }
export function useHistoryDay(dayId) { return useHistoryStore((state) => getEntries(state.historyDays).find((item) => item.dayId === dayId) || null); }
export function useHistoryEntries(dayId) { return useHistoryStore((state) => getEntries(getHistoryMap(state.historyEntriesByDay)[dayId])); }
export function useHistoryEntriesByDay() { return useHistoryStore((state) => getHistoryMap(state.historyEntriesByDay)); }
export function useHistoryLoading() { return useHistoryStore((state) => Boolean(state.historyLoading)); }
export function useHistoryLoadingMore() { return useHistoryStore((state) => Boolean(state.historyLoadingMore)); }
export function useHistoryHasMore() { return useHistoryStore((state) => Boolean(state.historyHasMore)); }
export function useHistoryRequestKey() { return useHistoryStore((state) => state.historyRequestKey || ''); }
export function useHistoryError() { return useHistoryStore((state) => state.historyError || ''); }
export function useHistoryEntriesLoadingByDay() { return useHistoryStore((state) => getHistoryMap(state.historyEntriesLoadingByDay)); }
export function useHistoryEntriesLoading(dayId) { return useHistoryStore((state) => Boolean(getHistoryMap(state.historyEntriesLoadingByDay)[dayId])); }
export function useSelectedDayTotals() { return useHistoryStore((state) => getTotals(state.daySummary)); }
export function useIsTodaySelected() { return useHistoryStore((state) => state.selectedDayId === getTodayKey()); }
export function useDeleteEntryAction() { return useHistoryStore((state) => state.deleteEntry); }
export function useLoadDaySummaryAction() { return useHistoryStore((state) => state.loadDaySummary); }
export function useLoadDayEntriesAction() { return useHistoryStore((state) => state.loadDayEntries); }
export function useLoadHistoryDaysAction() { return useHistoryStore((state) => state.loadHistoryDays); }
export function useLoadMoreHistoryDaysAction() { return useHistoryStore((state) => state.loadMoreHistoryDays); }
export function useLoadHistoryEntriesAction() { return useHistoryStore((state) => state.loadHistoryEntries); }
export function useSetSelectedDayIdAction() { return useHistoryStore((state) => state.setSelectedDayId); }
export function useClearHistoryErrorAction() { return useHistoryStore((state) => state.clearHistoryError); }
export function useRemoveDayEntryAction() { return useHistoryStore((state) => state.removeDayEntry); }
export function useSaveDayAdjustmentAction() { return useHistoryStore((state) => state.saveDayAdjustment); }
