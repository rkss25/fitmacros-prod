import { useDailyLogStore } from './dailyLogStore';

function pickTodayLogState(state) {
  return {
    selectedDayId: state.selectedDayId,
    daySummary: state.daySummary,
    dayEntries: state.dayEntries,
    summaryLoading: state.summaryLoading,
    entriesLoading: state.entriesLoading,
    todaySummary: state.todaySummary,
    todayEntries: state.todayEntries,
    todaySummaryLoading: state.todaySummaryLoading,
    todayEntriesLoading: state.todayEntriesLoading,
    todayError: state.todayError,
    entryLogging: state.entryLogging,
    entryDeleting: state.entryDeleting,
    autoLogReconciling: state.autoLogReconciling,
    lastAutoLogReconciledDayKey: state.lastAutoLogReconciledDayKey,
    lastAutoLogReconciledPremiumState: state.lastAutoLogReconciledPremiumState,
    lastAutoLogReconciledTemplateStateSignature:
      state.lastAutoLogReconciledTemplateStateSignature,
    autoLogError: state.autoLogError,
    activeLogRequestKey: state.activeLogRequestKey,
    activeDeleteEntryId: state.activeDeleteEntryId,
    daySummaryLastFetchedAtByDay: state.daySummaryLastFetchedAtByDay,
    dayEntriesLastFetchedAtByDay: state.dayEntriesLastFetchedAtByDay,
    clearTodayError: state.clearTodayError,
    loadDaySummary: state.loadDaySummary,
    loadDayEntries: state.loadDayEntries,
    logFromTemplate: state.logFromTemplate,
    logCustomEntry: state.logCustomEntry,
    deleteEntry: state.deleteEntry,
    removeDayEntry: state.removeDayEntry,
    clearDailyLog: state.clearDailyLog,
    reconcileAutoLogs: state.reconcileAutoLogs,
  };
}

export function selectTodayLogState() {
  return pickTodayLogState(useDailyLogStore.getState());
}

export function useTodayLogStore(selector = (state) => state) {
  return useDailyLogStore((state) => selector(pickTodayLogState(state)));
}

useTodayLogStore.getState = () => pickTodayLogState(useDailyLogStore.getState());
useTodayLogStore.setState = useDailyLogStore.setState;
useTodayLogStore.subscribe = useDailyLogStore.subscribe;
