import { getTodayKey } from '../lib/utils/date';
import { HISTORY_PAGE_SIZE_DEFAULT } from './dailyLogStore.helpers';

export function buildInitialDailyLogState() {
  return {
    selectedDayId: getTodayKey(),

    daySummary: null,
    dayEntries: [],
    summaryLoading: false,
    entriesLoading: false,

    todaySummary: null,
    todayEntries: [],
    todaySummaryLoading: false,
    todayEntriesLoading: false,

    todayError: '',
    historyError: '',

    entryLogging: false,
    entryDeleting: false,
    autoLogReconciling: false,
    autoLogMaintenanceQueued: false,
    autoLogPermissionDeniedForSession: false,
    lastAutoLogReconciledDayKey: '',
    lastAutoLogReconciledPremiumState: null,
    lastAutoLogReconciledTemplateStateSignature: '',
    autoLogError: '',
    activeLogRequestKey: '',
    activeDeleteEntryId: '',

    historyDays: [],
    historyLoading: false,
    historyLoadingMore: false,
    historyHasMore: false,
    historyNextCursor: null,
    historyPageSize: HISTORY_PAGE_SIZE_DEFAULT,
    historyEntriesByDay: {},
    historyEntriesLoadingByDay: {},

    daySummaryLastFetchedAtByDay: {},
    dayEntriesLastFetchedAtByDay: {},
    historyEntriesLastFetchedAtByDay: {},
    historyRequestKey: '',
    historyLastFetchedAt: 0,
    historyDaysByRequestKey: {},
    historyLastFetchedAtByRequestKey: {},
    historyHasMoreByRequestKey: {},
    historyNextCursorByRequestKey: {},
    historyPageSizeByRequestKey: {},
  };
}

// FILE: /src/stores/dailyLogStore.state.js
