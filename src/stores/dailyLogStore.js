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
import { addDaysToDayKey, getTodayKey } from '../lib/utils/date';
import {
  buildAutoLogCheckpointPatch,
  buildAutoLogTemplateStateSignature,
  resolveAutoLogBackfillDayKeys,
} from '../domain/autoLog';
import {
  ENTRY_SOURCE_TYPES,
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

  loadDaySummary: async (uid, dayId = get().selectedDayId, options = {}) => {
    if (!uid) return null;

    const force = Boolean(options?.force);
    const cacheTimestamp = get().daySummaryLastFetchedAtByDay[dayId];
    const cachedSummary = readCachedSummary(get(), dayId);

    if (!force && cachedSummary && isFresh(cacheTimestamp)) {
      return cachedSummary;
    }

    const isSelectedDayContext = dayId === get().selectedDayId;
    const isTodayContext = dayId === getTodayKey();

    if (isSelectedDayContext) {
      safeSetStoreState(
        set,
        {
          summaryLoading: true,
          todayError: '',
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_summary_selected_start',
        }
      );
    }

    if (isTodayContext) {
      safeSetStoreState(
        set,
        {
          todaySummaryLoading: true,
          todayError: '',
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_summary_today_start',
        }
      );
    }

    try {
      const summary = await getDaySummary(uid, dayId);
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => ({
          daySummary: isSelectedDayContext ? summary : state.daySummary,
          todaySummary: isTodayContext ? summary : state.todaySummary,
          summaryLoading: isSelectedDayContext ? false : state.summaryLoading,
          todaySummaryLoading: isTodayContext
            ? false
            : state.todaySummaryLoading,
          daySummaryLastFetchedAtByDay: {
            ...state.daySummaryLastFetchedAtByDay,
            [dayId]: fetchedAt,
          },
          historyDays: summary
            ? upsertHistorySummary(state.historyDays, summary)
            : state.historyDays,
          historyDaysByRequestKey: summary
            ? upsertHistorySummaryInCaches(
                state.historyDaysByRequestKey,
                summary
              )
            : state.historyDaysByRequestKey,
          historyLastFetchedAtByRequestKey: summary
            ? touchHistoryCacheTimestamps(
                state.historyLastFetchedAtByRequestKey,
                fetchedAt
              )
            : state.historyLastFetchedAtByRequestKey,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_summary_success',
        }
      );

      return summary;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'load_day_summary',
        dayId,
      });

      safeSetStoreState(
        set,
        (state) => ({
          summaryLoading: isSelectedDayContext ? false : state.summaryLoading,
          todaySummaryLoading: isTodayContext
            ? false
            : state.todaySummaryLoading,
          todayError:
            isSelectedDayContext || isTodayContext
              ? getUserFacingNetworkMessage(
                  error,
                  'Unable to load the day summary.'
                )
              : state.todayError,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_summary_failure',
        }
      );

      return null;
    }
  },

  loadDayEntries: async (uid, dayId = get().selectedDayId, options = {}) => {
    if (!uid) return [];

    const force = Boolean(options?.force);
    const cacheTimestamp = get().dayEntriesLastFetchedAtByDay[dayId];

    if (!force) {
      if (
        dayId === getTodayKey() &&
        get().todayEntries.length &&
        isFresh(cacheTimestamp)
      ) {
        return get().todayEntries;
      }

      if (
        dayId === get().selectedDayId &&
        get().dayEntries.length &&
        isFresh(cacheTimestamp)
      ) {
        return get().dayEntries;
      }
    }

    const isSelectedDayContext = dayId === get().selectedDayId;
    const isTodayContext = dayId === getTodayKey();

    if (isSelectedDayContext) {
      safeSetStoreState(
        set,
        {
          entriesLoading: true,
          todayError: '',
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_entries_selected_start',
        }
      );
    }

    if (isTodayContext) {
      safeSetStoreState(
        set,
        {
          todayEntriesLoading: true,
          todayError: '',
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_entries_today_start',
        }
      );
    }

    try {
      const entries = await listDayEntries(uid, dayId);
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => ({
          dayEntries: isSelectedDayContext ? entries : state.dayEntries,
          todayEntries: isTodayContext ? entries : state.todayEntries,
          entriesLoading: isSelectedDayContext ? false : state.entriesLoading,
          todayEntriesLoading: isTodayContext
            ? false
            : state.todayEntriesLoading,
          dayEntriesLastFetchedAtByDay: {
            ...state.dayEntriesLastFetchedAtByDay,
            [dayId]: fetchedAt,
          },
          historyEntriesByDay: {
            ...state.historyEntriesByDay,
            [dayId]: entries,
          },
          historyEntriesLastFetchedAtByDay: {
            ...state.historyEntriesLastFetchedAtByDay,
            [dayId]: fetchedAt,
          },
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_entries_success',
        }
      );

      return entries;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'load_day_entries',
        dayId,
      });

      safeSetStoreState(
        set,
        (state) => ({
          entriesLoading: isSelectedDayContext ? false : state.entriesLoading,
          todayEntriesLoading: isTodayContext
            ? false
            : state.todayEntriesLoading,
          todayError:
            isSelectedDayContext || isTodayContext
              ? getUserFacingNetworkMessage(
                  error,
                  'Unable to load day entries.'
                )
              : state.todayError,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_day_entries_failure',
        }
      );

      return [];
    }
  },

  refreshTodayLog: async (uid) => {
    if (!uid) return;

    safeSetStoreState(
      set,
      { todayError: '' },
      {
        storeName: 'dailyLogStore',
        actionName: 'refresh_today_log_start',
      }
    );

    await Promise.all([
      get().loadDaySummary(uid, getTodayKey(), { force: true }),
      get().loadDayEntries(uid, getTodayKey(), { force: true }),
    ]);
  },

  reconcileAutoLogs: async (uid, options = {}) => {
    if (!uid) return { createdEntries: [], skipped: true };

    const todayKey =
      String(options.todayKey || getTodayKey()).trim() || getTodayKey();
    const currentState = get();
    const requestedPremiumState = Boolean(options.isPremium);
    const templateStateSignature = buildAutoLogTemplateStateSignature(
      Array.isArray(options.templates) ? options.templates : []
    );

    if (currentState.autoLogReconciling) {
      return { createdEntries: [], skipped: true };
    }

    if (
      currentState.lastAutoLogReconciledDayKey === todayKey &&
      currentState.lastAutoLogReconciledPremiumState ===
        requestedPremiumState &&
      currentState.lastAutoLogReconciledTemplateStateSignature ===
        templateStateSignature
    ) {
      return { createdEntries: [], skipped: true };
    }

    safeSetStoreState(
      set,
      {
        autoLogReconciling: true,
        autoLogError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'reconcile_auto_logs_start',
      }
    );

    try {
      const templates = Array.isArray(options.templates)
        ? options.templates
        : [];
      const profileRecord = options.profile || null;
      const isPremium = requestedPremiumState;
      const autoLogState = profileRecord?.autoLog || {};
      const dayKeys = resolveAutoLogBackfillDayKeys(
        autoLogState,
        todayKey,
        undefined,
        {
          isPremium,
          effectiveHistoryDays: options.effectiveHistoryDays,
          templateStateSignature,
        }
      );
      const nextCheckpoint = buildAutoLogCheckpointPatch(todayKey, {
        ...autoLogState,
        lastPremiumState: isPremium ? 'premium' : 'free',
        lastTemplateStateSignature: templateStateSignature,
      });

      if (!isPremium || !templates.length || !dayKeys.length) {
        const savedAutoLogState = await saveUserAutoLogState(
          uid,
          nextCheckpoint
        );

        if (savedAutoLogState) {
          const profileStore = useProfileStore.getState();
          profileStore.setProfileLocal({
            ...(profileRecord || profileStore.profile || {}),
            autoLog: savedAutoLogState,
          });
        }

        safeSetStoreState(
          set,
          {
            autoLogReconciling: false,
            autoLogError: '',
            lastAutoLogReconciledDayKey: todayKey,
            lastAutoLogReconciledPremiumState: isPremium,
            lastAutoLogReconciledTemplateStateSignature: templateStateSignature,
          },
          {
            storeName: 'dailyLogStore',
            actionName: 'reconcile_auto_logs_checkpoint_only',
          }
        );

        return { createdEntries: [], skipped: true, checkpointOnly: true };
      }

      const result = await reconcileAutoLogEntries(uid, templates, {
        autoLog: autoLogState,
        dayKeys,
        todayKey,
      });
      const createdEntries = Array.isArray(result?.createdEntries)
        ? result.createdEntries
        : [];
      const savedAutoLogState = await saveUserAutoLogState(uid, nextCheckpoint);

      if (savedAutoLogState) {
        const profileStore = useProfileStore.getState();
        profileStore.setProfileLocal({
          ...(profileRecord || profileStore.profile || {}),
          autoLog: savedAutoLogState,
        });
      }

      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => {
          const nextState = {
            autoLogReconciling: false,
            autoLogError: '',
            lastAutoLogReconciledDayKey: todayKey,
            lastAutoLogReconciledPremiumState: isPremium,
            lastAutoLogReconciledTemplateStateSignature: templateStateSignature,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt
            ),
          };

          for (const createdResult of createdEntries) {
            const targetDayId = String(createdResult?.dayId || '').trim();
            const createdEntry = normalizeDayEntry(createdResult?.entry);
            const nextSummary = normalizeDaySummary(createdResult?.summary);

            if (!targetDayId || !createdEntry) {
              continue;
            }

            nextState.historyEntriesByDay = {
              ...(nextState.historyEntriesByDay || state.historyEntriesByDay),
              [targetDayId]: [
                createdEntry,
                ...(
                  (nextState.historyEntriesByDay || state.historyEntriesByDay)[
                    targetDayId
                  ] || []
                ).filter((item) => item.id !== createdEntry.id),
              ],
            };
            nextState.historyEntriesLastFetchedAtByDay = {
              ...(nextState.historyEntriesLastFetchedAtByDay ||
                state.historyEntriesLastFetchedAtByDay),
              [targetDayId]: fetchedAt,
            };
            nextState.dayEntriesLastFetchedAtByDay = {
              ...(nextState.dayEntriesLastFetchedAtByDay ||
                state.dayEntriesLastFetchedAtByDay),
              [targetDayId]: fetchedAt,
            };
            nextState.daySummaryLastFetchedAtByDay = {
              ...(nextState.daySummaryLastFetchedAtByDay ||
                state.daySummaryLastFetchedAtByDay),
              [targetDayId]: fetchedAt,
            };
            nextState.historyDays = nextSummary
              ? upsertHistorySummary(
                  nextState.historyDays || state.historyDays,
                  nextSummary
                )
              : nextState.historyDays || state.historyDays;
            nextState.historyDaysByRequestKey = nextSummary
              ? upsertHistorySummaryInCaches(
                  nextState.historyDaysByRequestKey ||
                    state.historyDaysByRequestKey,
                  nextSummary
                )
              : nextState.historyDaysByRequestKey ||
                state.historyDaysByRequestKey;

            if (targetDayId === todayKey) {
              nextState.todayEntries = [
                createdEntry,
                ...(nextState.todayEntries || state.todayEntries || []).filter(
                  (item) => item.id !== createdEntry.id
                ),
              ];
              nextState.todaySummary = nextSummary;
            }

            if (shouldSyncSelectedDay(state.selectedDayId, targetDayId)) {
              nextState.dayEntries = [
                createdEntry,
                ...(nextState.dayEntries || state.dayEntries || []).filter(
                  (item) => item.id !== createdEntry.id
                ),
              ];
              nextState.daySummary = nextSummary;
            }
          }

          return nextState;
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'reconcile_auto_logs_success',
        }
      );

      return {
        createdEntries,
        skipped: false,
      };
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'reconcile_auto_logs',
      });

      safeSetStoreState(
        set,
        {
          autoLogReconciling: false,
          autoLogError: getUserFacingNetworkMessage(
            error,
            'Unable to reconcile recurring logs right now.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'reconcile_auto_logs_failure',
        }
      );

      return { createdEntries: [], skipped: false, error: true };
    }
  },

  loadHistoryDays: async (uid, limit, options = {}) => {
    if (!uid) return [];

    const force = Boolean(options?.force);
    const normalizedLimit = limit == null ? null : limit;
    const requestKey = getHistoryCacheRequestKey(uid, normalizedLimit);
    const cachedHistoryDays = readCachedHistoryDays(get(), requestKey);
    const cacheTimestamp = get().historyLastFetchedAtByRequestKey[requestKey];
    const cachedHasMore = Boolean(get().historyHasMoreByRequestKey[requestKey]);
    const cachedNextCursor =
      get().historyNextCursorByRequestKey[requestKey] || null;
    const cachedPageSize =
      get().historyPageSizeByRequestKey[requestKey] ||
      HISTORY_PAGE_SIZE_DEFAULT;

    if (!force && cachedHistoryDays.length > 0 && isFresh(cacheTimestamp)) {
      safeSetStoreState(
        set,
        {
          historyDays: cachedHistoryDays,
          historyLoading: false,
          historyLoadingMore: false,
          historyError: '',
          historyRequestKey: requestKey,
          historyLastFetchedAt: cacheTimestamp,
          historyHasMore: cachedHasMore,
          historyNextCursor: cachedNextCursor,
          historyPageSize: cachedPageSize,
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_history_days_cache_hit',
        }
      );

      return cachedHistoryDays;
    }

    safeSetStoreState(
      set,
      {
        historyLoading: true,
        historyLoadingMore: false,
        historyError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'load_history_days_start',
      }
    );

    try {
      let normalizedDays = [];
      let hasMore = false;
      let nextCursor = null;
      let pageSize = HISTORY_PAGE_SIZE_DEFAULT;

      const startDayKey = String(options?.startDayKey || '').trim() || null;
      const endDayKey = String(options?.endDayKey || '').trim() || null;

      if (normalizedLimit == null) {
        const firstPage = await listDailySummariesPage(uid, {
          pageSize: HISTORY_PAGE_SIZE_DEFAULT,
          startDayKey,
          endDayKey,
        });

        normalizedDays = sortDaySummaries(firstPage.days);
        hasMore = firstPage.hasMore;
        nextCursor = firstPage.nextCursor;
        pageSize = firstPage.pageSize;
      } else {
        const page = await listDailySummariesPage(uid, {
          pageSize: normalizedLimit,
          startDayKey,
          endDayKey,
        });

        normalizedDays = sortDaySummaries(page.days);
        hasMore = page.hasMore;
        nextCursor = page.nextCursor;
        pageSize = page.pageSize;
      }

      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => ({
          historyDays: normalizedDays,
          historyLoading: false,
          historyLoadingMore: false,
          historyError: '',
          historyRequestKey: requestKey,
          historyLastFetchedAt: fetchedAt,
          historyHasMore: hasMore,
          historyNextCursor: nextCursor,
          historyPageSize: pageSize,
          historyDaysByRequestKey: writeHistoryDaysToCache(
            state.historyDaysByRequestKey,
            requestKey,
            normalizedDays
          ),
          historyLastFetchedAtByRequestKey: {
            ...state.historyLastFetchedAtByRequestKey,
            [requestKey]: fetchedAt,
          },
          historyHasMoreByRequestKey: {
            ...state.historyHasMoreByRequestKey,
            [requestKey]: hasMore,
          },
          historyNextCursorByRequestKey: {
            ...state.historyNextCursorByRequestKey,
            [requestKey]: nextCursor,
          },
          historyPageSizeByRequestKey: {
            ...state.historyPageSizeByRequestKey,
            [requestKey]: pageSize,
          },
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_history_days_success',
        }
      );

      trackEvent(analyticsEvents.historyLoaded, {
        daysLoaded: normalizedDays.length,
        limit: normalizedLimit,
        hasMore,
      });

      return normalizedDays;
    } catch (error) {
      reportError(error, {
        area: 'history',
        action: 'load_history_days',
        limit: normalizedLimit,
      });

      trackEvent(analyticsEvents.historyLoadFailed, {
        limit: normalizedLimit,
      });

      safeSetStoreState(
        set,
        {
          historyLoading: false,
          historyLoadingMore: false,
          historyError: getUserFacingNetworkMessage(
            error,
            'Unable to load history.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_history_days_failure',
        }
      );

      return [];
    }
  },

  loadMoreHistoryDays: async (uid, options = {}) => {
    if (!uid) {
      return [];
    }

    const requestKey = String(
      options?.requestKey || get().historyRequestKey
    ).trim();

    if (!requestKey) {
      return get().historyDays;
    }

    const state = get();
    const hasMore = Boolean(state.historyHasMoreByRequestKey[requestKey]);
    const cursor = state.historyNextCursorByRequestKey[requestKey] || null;
    const pageSize =
      state.historyPageSizeByRequestKey[requestKey] ||
      HISTORY_PAGE_SIZE_DEFAULT;

    if (!hasMore || !cursor) {
      return readCachedHistoryDays(state, requestKey);
    }

    safeSetStoreState(
      set,
      {
        historyLoadingMore: true,
        historyError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'load_more_history_days_start',
      }
    );

    try {
      const nextPage = await listDailySummariesPage(uid, {
        pageSize,
        cursor,
      });
      const currentDays = readCachedHistoryDays(get(), requestKey);
      const mergedDays = mergePaginatedHistoryDays(currentDays, nextPage.days);
      const fetchedAt = now();
      const shouldHydrateCurrentRequest =
        get().historyRequestKey === requestKey;

      safeSetStoreState(
        set,
        (currentState) => ({
          historyDays: shouldHydrateCurrentRequest
            ? mergedDays
            : currentState.historyDays,
          historyLoadingMore: false,
          historyLastFetchedAt: shouldHydrateCurrentRequest
            ? fetchedAt
            : currentState.historyLastFetchedAt,
          historyHasMore: shouldHydrateCurrentRequest
            ? nextPage.hasMore
            : currentState.historyHasMore,
          historyNextCursor: shouldHydrateCurrentRequest
            ? nextPage.nextCursor
            : currentState.historyNextCursor,
          historyPageSize: shouldHydrateCurrentRequest
            ? nextPage.pageSize
            : currentState.historyPageSize,
          historyDaysByRequestKey: writeHistoryDaysToCache(
            currentState.historyDaysByRequestKey,
            requestKey,
            mergedDays
          ),
          historyLastFetchedAtByRequestKey: {
            ...currentState.historyLastFetchedAtByRequestKey,
            [requestKey]: fetchedAt,
          },
          historyHasMoreByRequestKey: {
            ...currentState.historyHasMoreByRequestKey,
            [requestKey]: nextPage.hasMore,
          },
          historyNextCursorByRequestKey: {
            ...currentState.historyNextCursorByRequestKey,
            [requestKey]: nextPage.nextCursor,
          },
          historyPageSizeByRequestKey: {
            ...currentState.historyPageSizeByRequestKey,
            [requestKey]: nextPage.pageSize,
          },
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_more_history_days_success',
        }
      );

      trackEvent(analyticsEvents.historyLoaded, {
        daysLoaded: nextPage.days.length,
        limit: getHistoryLimitFromRequestKey(requestKey),
        paginated: true,
        append: true,
        hasMore: nextPage.hasMore,
      });

      return mergedDays;
    } catch (error) {
      reportError(error, {
        area: 'history',
        action: 'load_more_history_days',
        requestKey,
      });

      safeSetStoreState(
        set,
        {
          historyLoadingMore: false,
          historyError: getUserFacingNetworkMessage(
            error,
            'Unable to load more history.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_more_history_days_failure',
        }
      );

      return readCachedHistoryDays(get(), requestKey);
    }
  },

  loadHistoryEntries: async (uid, dayId, options = {}) => {
    if (!uid || !dayId) return [];

    const force = Boolean(options?.force);
    const existingEntries = get().historyEntriesByDay[dayId] || [];
    const cacheTimestamp = get().historyEntriesLastFetchedAtByDay[dayId];
    const shouldUseCache =
      !force && existingEntries.length > 0 && isFresh(cacheTimestamp);

    if (shouldUseCache) {
      return existingEntries;
    }

    safeSetStoreState(
      set,
      (state) => ({
        historyError: '',
        historyEntriesLoadingByDay: {
          ...state.historyEntriesLoadingByDay,
          [dayId]: true,
        },
      }),
      {
        storeName: 'dailyLogStore',
        actionName: 'load_history_entries_start',
      }
    );

    try {
      const entries = await listDayEntries(uid, dayId);
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => ({
          historyEntriesByDay: {
            ...state.historyEntriesByDay,
            [dayId]: entries,
          },
          historyEntriesLoadingByDay: {
            ...state.historyEntriesLoadingByDay,
            [dayId]: false,
          },
          historyEntriesLastFetchedAtByDay: {
            ...state.historyEntriesLastFetchedAtByDay,
            [dayId]: fetchedAt,
          },
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_history_entries_success',
        }
      );

      return entries;
    } catch (error) {
      reportError(error, {
        area: 'history',
        action: 'load_history_entries',
        dayId,
      });

      safeSetStoreState(
        set,
        (state) => ({
          historyError: getUserFacingNetworkMessage(
            error,
            'Unable to load entries for the selected day.'
          ),
          historyEntriesLoadingByDay: {
            ...state.historyEntriesLoadingByDay,
            [dayId]: false,
          },
        }),
        {
          storeName: 'dailyLogStore',
          actionName: 'load_history_entries_failure',
        }
      );

      return [];
    }
  },

  logFromTemplate: async (
    uid,
    template,
    servings = 1,
    dayId = getTodayKey(),
    options = {}
  ) => {
    if (!uid || !template) return null;

    const targetDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
    const requestKey = [
      uid,
      targetDayId,
      template.id || template.name || 'meal',
      servings,
    ].join('::');

    if (get().entryLogging && get().activeLogRequestKey === requestKey) {
      return null;
    }

    safeSetStoreState(
      set,
      {
        entryLogging: true,
        activeLogRequestKey: requestKey,
        todayError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'log_from_template_start',
      }
    );

    try {
      const result = await logEntryFromTemplate(
        uid,
        template,
        servings,
        targetDayId,
        {
          source: options?.source || ENTRY_SOURCE_TYPES.MANUAL,
        }
      );
      const createdEntry = normalizeDayEntry(result?.entry);
      const nextSummary = normalizeDaySummary(result?.summary);

      if (!createdEntry) {
        throw new Error('Unable to create the requested log entry.');
      }

      const todayKey = getTodayKey();
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => {
          const nextState = {
            entryLogging: false,
            activeLogRequestKey: '',
            todayError: '',
            historyDays: nextSummary
              ? upsertHistorySummary(state.historyDays, nextSummary)
              : state.historyDays,
            historyDaysByRequestKey: nextSummary
              ? upsertHistorySummaryInCaches(
                  state.historyDaysByRequestKey,
                  nextSummary
                )
              : state.historyDaysByRequestKey,
            historyEntriesByDay: {
              ...state.historyEntriesByDay,
              [targetDayId]: [
                createdEntry,
                ...(state.historyEntriesByDay[targetDayId] || []).filter(
                  (item) => item.id !== createdEntry.id
                ),
              ],
            },
            historyEntriesLastFetchedAtByDay: {
              ...state.historyEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            dayEntriesLastFetchedAtByDay: {
              ...state.dayEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            daySummaryLastFetchedAtByDay: {
              ...state.daySummaryLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            historyLastFetchedAt: fetchedAt,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt
            ),
          };

          if (targetDayId === todayKey) {
            nextState.todayEntries = [
              createdEntry,
              ...state.todayEntries.filter(
                (item) => item.id !== createdEntry.id
              ),
            ];
            nextState.todaySummary = nextSummary;
          }

          if (shouldSyncSelectedDay(state.selectedDayId, targetDayId)) {
            nextState.dayEntries = [
              createdEntry,
              ...state.dayEntries.filter((item) => item.id !== createdEntry.id),
            ];
            nextState.daySummary = nextSummary;
          }

          return nextState;
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'log_from_template_success',
        }
      );
      trackLoggingSuccessEvents(get(), targetDayId, nextSummary, createdEntry, {
        servings,
        templateId: template.id || null,
        templateName: template.name || 'Meal',
      });

      return createdEntry;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'log_from_template',
        dayId: targetDayId,
        templateId: template?.id || null,
      });

      trackEvent(analyticsEvents.foodLogCreateFailed, {
        dayId: targetDayId,
        templateId: template?.id || null,
      });

      safeSetStoreState(
        set,
        {
          entryLogging: false,
          activeLogRequestKey: '',
          todayError: getUserFacingNetworkMessage(
            error,
            'Unable to log template entry.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'log_from_template_failure',
        }
      );

      return null;
    }
  },

  logCustomEntry: async (uid, entryInput, dayId = getTodayKey()) => {
    if (!uid || !entryInput) return null;

    const targetDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
    const normalizedName = String(
      entryInput.templateName || entryInput.name || 'Meal'
    ).trim();
    const requestKey = [uid, targetDayId, normalizedName, 'manual'].join('::');

    if (get().entryLogging && get().activeLogRequestKey === requestKey) {
      return null;
    }

    safeSetStoreState(
      set,
      {
        entryLogging: true,
        activeLogRequestKey: requestKey,
        todayError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'log_custom_entry_start',
      }
    );

    try {
      const result = await logCustomDayEntry(uid, entryInput, targetDayId);
      const createdEntry = normalizeDayEntry(result?.entry);
      const nextSummary = normalizeDaySummary(result?.summary);

      if (!createdEntry) {
        throw new Error('Unable to create the requested log entry.');
      }

      const todayKey = getTodayKey();
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => {
          const nextState = {
            entryLogging: false,
            activeLogRequestKey: '',
            todayError: '',
            historyDays: nextSummary
              ? upsertHistorySummary(state.historyDays, nextSummary)
              : state.historyDays,
            historyDaysByRequestKey: nextSummary
              ? upsertHistorySummaryInCaches(
                  state.historyDaysByRequestKey,
                  nextSummary
                )
              : state.historyDaysByRequestKey,
            historyEntriesByDay: {
              ...state.historyEntriesByDay,
              [targetDayId]: [
                createdEntry,
                ...(state.historyEntriesByDay[targetDayId] || []).filter(
                  (item) => item.id !== createdEntry.id
                ),
              ],
            },
            historyEntriesLastFetchedAtByDay: {
              ...state.historyEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            dayEntriesLastFetchedAtByDay: {
              ...state.dayEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            daySummaryLastFetchedAtByDay: {
              ...state.daySummaryLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            historyLastFetchedAt: fetchedAt,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt
            ),
          };

          if (targetDayId === todayKey) {
            nextState.todayEntries = [
              createdEntry,
              ...state.todayEntries.filter(
                (item) => item.id !== createdEntry.id
              ),
            ];
            nextState.todaySummary = nextSummary;
          }

          if (shouldSyncSelectedDay(state.selectedDayId, targetDayId)) {
            nextState.dayEntries = [
              createdEntry,
              ...state.dayEntries.filter((item) => item.id !== createdEntry.id),
            ];
            nextState.daySummary = nextSummary;
          }

          return nextState;
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'log_custom_entry_success',
        }
      );
      trackLoggingSuccessEvents(get(), targetDayId, nextSummary, createdEntry, {
        servings: createdEntry.servings,
        templateId: null,
        templateName: createdEntry.templateName || normalizedName,
      });

      return createdEntry;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'log_custom_entry',
        dayId: targetDayId,
      });

      trackEvent(analyticsEvents.foodLogCreateFailed, {
        dayId: targetDayId,
        templateId: null,
      });

      safeSetStoreState(
        set,
        {
          entryLogging: false,
          activeLogRequestKey: '',
          todayError: getUserFacingNetworkMessage(
            error,
            'Unable to log this food entry.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'log_custom_entry_failure',
        }
      );

      return null;
    }
  },

  saveDayAdjustment: async (uid, targetTotals, dayId = get().selectedDayId) => {
    if (!uid || !targetTotals) return null;

    const targetDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
    const requestKey = [
      uid,
      targetDayId,
      targetTotals.kcal,
      targetTotals.proteinG,
      targetTotals.carbsG,
      targetTotals.fatG,
      'adjustment',
    ].join('::');

    if (get().entryLogging && get().activeLogRequestKey === requestKey) {
      return null;
    }

    safeSetStoreState(
      set,
      {
        entryLogging: true,
        activeLogRequestKey: requestKey,
        todayError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'save_day_adjustment_start',
      }
    );

    try {
      const result = await upsertDayAdjustment(uid, targetTotals, targetDayId);
      const savedEntry = normalizeDayEntry(result?.entry);
      const removedEntryId = String(result?.removedEntryId || '').trim();
      const nextSummary = normalizeDaySummary(result?.summary);
      const todayKey = getTodayKey();
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => {
          const currentEntries = state.historyEntriesByDay[targetDayId] || [];
          const nextHistoryEntries = savedEntry
            ? [
                ...currentEntries.filter((item) => item.id !== savedEntry.id),
                savedEntry,
              ]
            : currentEntries.filter((item) => item.id !== removedEntryId);

          const nextState = {
            entryLogging: false,
            activeLogRequestKey: '',
            todayError: '',
            historyDays: nextSummary
              ? upsertHistorySummary(state.historyDays, nextSummary)
              : removeHistorySummary(state.historyDays, targetDayId),
            historyDaysByRequestKey: nextSummary
              ? upsertHistorySummaryInCaches(
                  state.historyDaysByRequestKey,
                  nextSummary
                )
              : removeHistorySummaryFromCaches(
                  state.historyDaysByRequestKey,
                  targetDayId
                ),
            historyEntriesByDay: {
              ...state.historyEntriesByDay,
              [targetDayId]: nextHistoryEntries,
            },
            historyEntriesLastFetchedAtByDay: {
              ...state.historyEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            dayEntriesLastFetchedAtByDay: {
              ...state.dayEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            daySummaryLastFetchedAtByDay: {
              ...state.daySummaryLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            historyLastFetchedAt: fetchedAt,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt
            ),
          };

          if (targetDayId === todayKey) {
            nextState.todayEntries = savedEntry
              ? [
                  ...state.todayEntries.filter(
                    (item) => item.id !== savedEntry.id
                  ),
                  savedEntry,
                ]
              : state.todayEntries.filter((item) => item.id !== removedEntryId);
            nextState.todaySummary = nextSummary;
          }

          if (shouldSyncSelectedDay(state.selectedDayId, targetDayId)) {
            nextState.dayEntries = savedEntry
              ? [
                  ...state.dayEntries.filter(
                    (item) => item.id !== savedEntry.id
                  ),
                  savedEntry,
                ]
              : state.dayEntries.filter((item) => item.id !== removedEntryId);
            nextState.daySummary = nextSummary;
          }

          return nextState;
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'save_day_adjustment_success',
        }
      );
      trackLoggingSuccessEvents(get(), targetDayId, nextSummary, savedEntry, {
        servings: 1,
        templateId: null,
        templateName: savedEntry?.templateName || 'Adjustment',
        source: ENTRY_SOURCE_TYPES.ADJUSTMENT,
      });

      return savedEntry;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'save_day_adjustment',
        dayId: targetDayId,
      });

      trackEvent(analyticsEvents.foodLogCreateFailed, {
        dayId: targetDayId,
        templateId: null,
        source: ENTRY_SOURCE_TYPES.ADJUSTMENT,
      });

      safeSetStoreState(
        set,
        {
          entryLogging: false,
          activeLogRequestKey: '',
          todayError: getUserFacingNetworkMessage(
            error,
            'Unable to save this adjustment.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'save_day_adjustment_failure',
        }
      );

      return null;
    }
  },

  removeDayEntry: async (uid, entry, dayId = get().selectedDayId) => {
    if (!uid || !entry?.id) return null;

    const normalizedEntry = normalizeDayEntry(entry);
    const targetDayId = String(dayId || getTodayKey()).trim() || getTodayKey();

    if (
      get().entryDeleting &&
      get().activeDeleteEntryId === normalizedEntry.id
    ) {
      return null;
    }

    safeSetStoreState(
      set,
      {
        entryDeleting: true,
        activeDeleteEntryId: normalizedEntry.id,
        todayError: '',
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'remove_day_entry_start',
      }
    );

    try {
      const result = await deleteDayEntry(uid, normalizedEntry, targetDayId);
      const removedEntryId = String(result?.entryId || normalizedEntry.id);
      const nextSummary = normalizeDaySummary(result?.summary);
      const todayKey = getTodayKey();
      const fetchedAt = now();

      safeSetStoreState(
        set,
        (state) => {
          const nextState = {
            entryDeleting: false,
            activeDeleteEntryId: '',
            todayError: '',
            historyDays: nextSummary
              ? upsertHistorySummary(state.historyDays, nextSummary)
              : removeHistorySummary(state.historyDays, targetDayId),
            historyDaysByRequestKey: nextSummary
              ? upsertHistorySummaryInCaches(
                  state.historyDaysByRequestKey,
                  nextSummary
                )
              : removeHistorySummaryFromCaches(
                  state.historyDaysByRequestKey,
                  targetDayId
                ),
            historyEntriesByDay: {
              ...state.historyEntriesByDay,
              [targetDayId]: (
                state.historyEntriesByDay[targetDayId] || []
              ).filter((item) => item.id !== removedEntryId),
            },
            historyEntriesLastFetchedAtByDay: {
              ...state.historyEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            dayEntriesLastFetchedAtByDay: {
              ...state.dayEntriesLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            daySummaryLastFetchedAtByDay: {
              ...state.daySummaryLastFetchedAtByDay,
              [targetDayId]: fetchedAt,
            },
            historyLastFetchedAt: fetchedAt,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt
            ),
          };

          if (targetDayId === todayKey) {
            nextState.todayEntries = state.todayEntries.filter(
              (item) => item.id !== removedEntryId
            );
            nextState.todaySummary = nextSummary;
          }

          if (shouldSyncSelectedDay(state.selectedDayId, targetDayId)) {
            nextState.dayEntries = state.dayEntries.filter(
              (item) => item.id !== removedEntryId
            );
            nextState.daySummary = nextSummary;
          }

          return nextState;
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'remove_day_entry_success',
        }
      );

      trackEvent(analyticsEvents.foodLogDeleted, {
        dayId: targetDayId,
        entryId: removedEntryId,
        kcal: normalizedEntry.kcal,
      });

      return removedEntryId;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: 'remove_day_entry',
        dayId: targetDayId,
        entryId: normalizedEntry.id,
      });

      trackEvent(analyticsEvents.foodLogDeleteFailed, {
        dayId: targetDayId,
        entryId: normalizedEntry.id,
      });

      safeSetStoreState(
        set,
        {
          entryDeleting: false,
          activeDeleteEntryId: '',
          todayError: getUserFacingNetworkMessage(
            error,
            'Unable to delete the selected entry.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'remove_day_entry_failure',
        }
      );

      return null;
    }
  },

  clearDailyLog: () =>
    safeSetStoreState(set, buildInitialDailyLogState(), {
      storeName: 'dailyLogStore',
      actionName: 'clear_daily_log',
    }),
}));

// FILE: /src/stores/dailyLogStore.js
function getSummaryEntryCount(summary) {
  return Number(summary?.entryCount || 0);
}

function shouldTrackDailyLogCompleted(previousSummary, nextSummary) {
  return getSummaryEntryCount(previousSummary) <= 0 && getSummaryEntryCount(nextSummary) > 0;
}

function buildHistoryDaysWithSummary(historyDays = [], nextSummary = null) {
  if (!nextSummary?.dayId) {
    return historyDays;
  }

  const filteredDays = historyDays.filter((day) => String(day?.dayId || '') !== String(nextSummary.dayId));
  return [nextSummary, ...filteredDays].sort((left, right) => String(right?.dayId || '').localeCompare(String(left?.dayId || '')));
}

function getTrackedDayIds(historyDays = []) {
  return historyDays
    .filter((day) => Number(day?.entryCount || 0) > 0 && String(day?.dayId || '').trim())
    .map((day) => String(day.dayId).trim());
}

function computeCurrentLoggingStreak(historyDays = [], targetDayId = getTodayKey()) {
  const loggedDayIds = new Set(getTrackedDayIds(historyDays));
  const resolvedTargetDayId = String(targetDayId || getTodayKey()).trim() || getTodayKey();

  if (!loggedDayIds.has(resolvedTargetDayId)) {
    return 0;
  }

  let streak = 0;
  let cursor = resolvedTargetDayId;

  while (cursor && loggedDayIds.has(cursor)) {
    streak += 1;
    cursor = addDaysToDayKey(cursor, -1);
  }

  return streak;
}

function buildLoggingAnalyticsPayload(state, targetDayId, nextSummary, createdEntry, basePayload = {}) {
  const previousSummary =
    (state.selectedDayId === targetDayId ? state.daySummary : null) ||
    (targetDayId === getTodayKey() ? state.todaySummary : null) ||
    state.historyDays.find((day) => String(day?.dayId || '') === String(targetDayId)) ||
    null;
  const nextHistoryDays = buildHistoryDaysWithSummary(state.historyDays, nextSummary);
  const previousStreak = computeCurrentLoggingStreak(state.historyDays, targetDayId);
  const nextStreak = computeCurrentLoggingStreak(nextHistoryDays, targetDayId);

  return {
    payload: {
      ...basePayload,
      dayId: targetDayId,
      entryId: createdEntry?.id || null,
      entryCount: getSummaryEntryCount(nextSummary),
      kcal: Number(createdEntry?.kcal || 0),
      source: createdEntry?.source || basePayload.source || null,
      templateId: createdEntry?.templateId || basePayload.templateId || null,
      templateName: createdEntry?.templateName || basePayload.templateName || null,
    },
    shouldTrackFirstMacroLogged:
      getSummaryEntryCount(previousSummary) <= 0 &&
      getTrackedDayIds(state.historyDays).length === 0,
    shouldTrackDailyLogCompleted: shouldTrackDailyLogCompleted(previousSummary, nextSummary),
    previousStreak,
    nextStreak,
  };
}

function trackLoggingSuccessEvents(state, targetDayId, nextSummary, createdEntry, basePayload = {}) {
  const analyticsState = buildLoggingAnalyticsPayload(
    state,
    targetDayId,
    nextSummary,
    createdEntry,
    basePayload
  );
  const eventPayload = analyticsState.payload;

  trackEvent(analyticsEvents.foodLogCreated, eventPayload);

  if (analyticsState.shouldTrackFirstMacroLogged) {
    trackEvent(analyticsEvents.firstMacroLogged, eventPayload);
  }

  if (eventPayload.source === ENTRY_SOURCE_TYPES.QUICK_ADD) {
    trackEvent(analyticsEvents.quickAddUsed, eventPayload);
  }

  if (eventPayload.templateId) {
    trackEvent(analyticsEvents.templateUsed, eventPayload);
  }

  if (analyticsState.shouldTrackDailyLogCompleted) {
    trackEvent(analyticsEvents.dailyLogCompleted, eventPayload);
  }

  if (analyticsState.nextStreak > analyticsState.previousStreak) {
    trackEvent(analyticsEvents.streakProgressed, {
      ...eventPayload,
      streakLength: analyticsState.nextStreak,
      previousStreakLength: analyticsState.previousStreak,
    });
  }
}


