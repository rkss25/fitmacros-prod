import { create } from 'zustand';
import {
  getDaySummary,
  listDayEntries,
  logEntryFromTemplate,
  logCustomDayEntry,
  deleteDayEntry,
  listDailySummariesPage,
  reconcileAutoLogEntries,
  upsertDayAdjustment,
} from '../lib/firebase/dailyLogRepo';
import { getTodayKey } from '../lib/utils/date';
import { computeEnginePhysiology, getEngineLoggingStreak } from '../core/engine/indexPublic';
import {
  buildAutoLogTemplateStateSignature,
  buildNextAutoLogStateAfterPass,
  resolveAutoLogSessionPlan,
} from '../domain/autoLog';
import {
  ENTRY_SOURCE_TYPES,
  buildDailyContextSnapshot,
  normalizeDayEntry,
  normalizeDaySummary,
  sortDaySummaries,
} from '../domain/dailyLogs';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import {
  getHistoryCacheRequestKey,
  getHistoryLimitFromRequestKey,
  isFresh,
  mergePaginatedHistoryDays,
  now,
  readCachedHistoryDays,
  readCachedSummary,
  removeHistorySummary,
  removeHistorySummaryFromCaches,
  shouldSyncSelectedDay,
  touchHistoryCacheTimestamps,
  upsertHistorySummary,
  upsertHistorySummaryInCaches,
  writeHistoryDaysToCache,
  HISTORY_PAGE_SIZE_DEFAULT,
} from './dailyLogStore.helpers';
import { buildInitialDailyLogState } from './dailyLogStore.state';
import { saveUserAutoLogState } from '../lib/firebase/profileRepo';
import { useProfileStore } from './profileStore';
import { createDailyLogReadActions } from './dailyLogStore.readActions';
import { createDailyLogWriteActions } from './dailyLogStore.writeActions';

const dailyLogStoreDeps = {
  getDaySummary,
  listDayEntries,
  logEntryFromTemplate,
  logCustomDayEntry,
  deleteDayEntry,
  listDailySummariesPage,
  reconcileAutoLogEntries,
  upsertDayAdjustment,
  getTodayKey,
  computeEnginePhysiology,
  getEngineLoggingStreak,
  buildAutoLogTemplateStateSignature,
  buildNextAutoLogStateAfterPass,
  resolveAutoLogSessionPlan,
  ENTRY_SOURCE_TYPES,
  buildDailyContextSnapshot,
  normalizeDayEntry,
  normalizeDaySummary,
  sortDaySummaries,
  getUserFacingNetworkMessage,
  reportError,
  trackEvent,
  analyticsEvents,
  safeSetStoreState,
  getHistoryCacheRequestKey,
  getHistoryLimitFromRequestKey,
  isFresh,
  mergePaginatedHistoryDays,
  now,
  readCachedHistoryDays,
  readCachedSummary,
  removeHistorySummary,
  removeHistorySummaryFromCaches,
  shouldSyncSelectedDay,
  touchHistoryCacheTimestamps,
  upsertHistorySummary,
  upsertHistorySummaryInCaches,
  writeHistoryDaysToCache,
  HISTORY_PAGE_SIZE_DEFAULT,
  buildInitialDailyLogState,
  saveUserAutoLogState,
  useProfileStore,
};

export const useDailyLogStore = create((set, get) => ({
  ...buildInitialDailyLogState(),

  clearTodayError: () =>
    safeSetStoreState(
      set,
      { todayError: '' },
      {
        storeName: 'dailyLogStore',
        actionName: 'clear_today_error',
      }
    ),

  clearHistoryError: () =>
    safeSetStoreState(
      set,
      { historyError: '' },
      {
        storeName: 'dailyLogStore',
        actionName: 'clear_history_error',
      }
    ),

  setSelectedDayId: (dayId) =>
    safeSetStoreState(
      set,
      { selectedDayId: dayId },
      {
        storeName: 'dailyLogStore',
        actionName: 'set_selected_day_id',
      }
    ),

  ...createDailyLogReadActions({
    set,
    get,
    deps: dailyLogStoreDeps,
  }),

  ...createDailyLogWriteActions({
    set,
    get,
    deps: dailyLogStoreDeps,
  }),
}));
