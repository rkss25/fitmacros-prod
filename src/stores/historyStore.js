import { useDailyLogStore } from './dailyLogStore';

function pickHistoryState(state) {
  return {
    selectedDayId: state.selectedDayId,
    daySummary: state.daySummary,
    dayEntries: state.dayEntries,
    summaryLoading: state.summaryLoading,
    entriesLoading: state.entriesLoading,
    historyDays: state.historyDays,
    historyLoading: state.historyLoading,
    historyLoadingMore: state.historyLoadingMore,
    historyHasMore: state.historyHasMore,
    historyNextCursor: state.historyNextCursor,
    historyPageSize: state.historyPageSize,
    historyEntriesByDay: state.historyEntriesByDay,
    historyEntriesLoadingByDay: state.historyEntriesLoadingByDay,
    historyError: state.historyError,
    historyRequestKey: state.historyRequestKey,
    historyLastFetchedAt: state.historyLastFetchedAt,
    historyDaysByRequestKey: state.historyDaysByRequestKey,
    historyLastFetchedAtByRequestKey: state.historyLastFetchedAtByRequestKey,
    historyHasMoreByRequestKey: state.historyHasMoreByRequestKey,
    historyNextCursorByRequestKey: state.historyNextCursorByRequestKey,
    historyPageSizeByRequestKey: state.historyPageSizeByRequestKey,
    historyEntriesLastFetchedAtByDay: state.historyEntriesLastFetchedAtByDay,
    daySummaryLastFetchedAtByDay: state.daySummaryLastFetchedAtByDay,
    dayEntriesLastFetchedAtByDay: state.dayEntriesLastFetchedAtByDay,
    setSelectedDayId: state.setSelectedDayId,
    clearHistoryError: state.clearHistoryError,
    loadDaySummary: state.loadDaySummary,
    loadDayEntries: state.loadDayEntries,
    loadHistoryDays: state.loadHistoryDays,
    loadMoreHistoryDays: state.loadMoreHistoryDays,
    loadHistoryEntries: state.loadHistoryEntries,
    saveDayAdjustment: state.saveDayAdjustment,
    deleteEntry: state.deleteEntry,
    removeDayEntry: state.removeDayEntry,
    clearDailyLog: state.clearDailyLog,
  };
}

export function selectHistoryStoreState() {
  return pickHistoryState(useDailyLogStore.getState());
}

export function useHistoryStore(selector = (state) => state) {
  return useDailyLogStore((state) => selector(pickHistoryState(state)));
}

useHistoryStore.getState = () => pickHistoryState(useDailyLogStore.getState());
useHistoryStore.setState = useDailyLogStore.setState;
useHistoryStore.subscribe = useDailyLogStore.subscribe;
