
function isPermissionDeniedError(error) {
  const code = String(error?.code || '').toLowerCase();
  const message = String(error?.message || '').toLowerCase();

  return code.includes('permission-denied')
    || message.includes('missing or insufficient permissions');
}

export function createDailyLogReadActions({ set, get, deps }) {
  const {
    getDaySummary,
    listDayEntries,
    listDailySummariesPage,
    getTodayKey,
    buildBrainCoachingWindow,
    computeEnginePhysiology,
    getEngineLoggingStreak,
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
    historyRequestIncludesDay,
    parseHistoryCacheRequestKey,
    isFresh,
    mergePaginatedHistoryDays,
    now,
    readCachedHistoryDays,
    readCachedSummary,
    shouldSyncSelectedDay,
    touchHistoryCacheTimestamps,
    upsertHistorySummary,
    upsertHistorySummaryInCaches,
    writeHistoryDaysToCache,
    HISTORY_PAGE_SIZE_DEFAULT,
  } = deps;


  return {
  loadDaySummary: async (uid, dayId = get().selectedDayId, options = {}) => {
    if (!uid) return null;

    const force = Boolean(options?.force);
    const quiet = Boolean(options?.quiet || options?.prefetch);
    const cacheTimestamp = get().daySummaryLastFetchedAtByDay[dayId];
    const cachedSummary = readCachedSummary(get(), dayId);

    if (!force && cachedSummary && isFresh(cacheTimestamp)) {
      return cachedSummary;
    }

    const isSelectedDayContext = dayId === get().selectedDayId;
    const isTodayContext = dayId === getTodayKey();

    if (isSelectedDayContext && !quiet) {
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

    if (isTodayContext && !quiet) {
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
          summaryLoading: isSelectedDayContext && !quiet ? false : state.summaryLoading,
          todaySummaryLoading: isTodayContext && !quiet
            ? false
            : state.todaySummaryLoading,
          daySummaryLastFetchedAtByDay: {
            ...state.daySummaryLastFetchedAtByDay,
            [dayId]: fetchedAt,
          },
          historyDays: summary
            ? upsertHistorySummary(state.historyDays, summary)
            : state.historyDays,
          coachingHistoryDays: summary && state.coachingHistoryRequestKey && historyRequestIncludesDay(
            state.coachingHistoryRequestKey,
            summary.dayId
          )
            ? upsertHistorySummary(state.coachingHistoryDays, summary)
            : state.coachingHistoryDays,
          historyDaysByRequestKey: summary
            ? upsertHistorySummaryInCaches(
                state.historyDaysByRequestKey,
                summary
              )
            : state.historyDaysByRequestKey,
          historyLastFetchedAtByRequestKey: summary
            ? touchHistoryCacheTimestamps(
                state.historyLastFetchedAtByRequestKey,
                fetchedAt,
                dayId
              )
            : state.historyLastFetchedAtByRequestKey,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: quiet
            ? 'load_day_summary_background_success'
            : 'load_day_summary_success',
        }
      );

      return summary;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: quiet ? 'load_day_summary_background' : 'load_day_summary',
        dayId,
      });

      safeSetStoreState(
        set,
        (state) => ({
          summaryLoading: isSelectedDayContext && !quiet ? false : state.summaryLoading,
          todaySummaryLoading: isTodayContext && !quiet
            ? false
            : state.todaySummaryLoading,
          todayError: state.todayError,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: quiet
            ? 'load_day_summary_background_failure'
            : 'load_day_summary_failure',
        }
      );

      if (options?.throwOnError) {
        throw error;
      }

      return cachedSummary || null;
    }
  },

  loadDayEntries: async (uid, dayId = get().selectedDayId, options = {}) => {
    if (!uid) return [];

    const force = Boolean(options?.force);
    const quiet = Boolean(options?.quiet || options?.prefetch);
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

    if (isSelectedDayContext && !quiet) {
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

    if (isTodayContext && !quiet) {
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
          entriesLoading: isSelectedDayContext && !quiet ? false : state.entriesLoading,
          todayEntriesLoading: isTodayContext && !quiet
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
          actionName: quiet
            ? 'load_day_entries_background_success'
            : 'load_day_entries_success',
        }
      );

      return entries;
    } catch (error) {
      reportError(error, {
        area: 'daily_log',
        action: quiet ? 'load_day_entries_background' : 'load_day_entries',
        dayId,
      });

      safeSetStoreState(
        set,
        (state) => ({
          entriesLoading: isSelectedDayContext && !quiet ? false : state.entriesLoading,
          todayEntriesLoading: isTodayContext && !quiet
            ? false
            : state.todayEntriesLoading,
          todayError: state.todayError,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: quiet
            ? 'load_day_entries_background_failure'
            : 'load_day_entries_failure',
        }
      );

      if (dayId === getTodayKey() && Array.isArray(get().todayEntries)) {
        return get().todayEntries;
      }

      if (dayId === get().selectedDayId && Array.isArray(get().dayEntries)) {
        return get().dayEntries;
      }

      if (options?.throwOnError) {
        throw error;
      }

      return get().historyEntriesByDay[dayId] || [];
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

  loadHistoryDays: async (uid, limit, options = {}) => {
    if (!uid) return [];

    const force = Boolean(options?.force);
    const prefetch = Boolean(options?.prefetch || options?.quiet);
    const normalizedLimit = limit == null ? null : limit;
    const startDayKey = String(options?.startDayKey || '').trim() || null;
    const endDayKey = String(options?.endDayKey || '').trim() || null;
    const requestKey = getHistoryCacheRequestKey(uid, normalizedLimit, {
      startDayKey,
      endDayKey,
    });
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
          historyDays: prefetch && get().historyRequestKey !== requestKey ? get().historyDays : cachedHistoryDays,
          historyLoading: prefetch ? get().historyLoading : false,
          historyLoadingMore: prefetch ? get().historyLoadingMore : false,
          historyError: prefetch ? get().historyError : '',
          historyRequestKey: prefetch && get().historyRequestKey !== requestKey ? get().historyRequestKey : requestKey,
          historyLastFetchedAt: prefetch && get().historyRequestKey !== requestKey ? get().historyLastFetchedAt : cacheTimestamp,
          historyHasMore: prefetch && get().historyRequestKey !== requestKey ? get().historyHasMore : cachedHasMore,
          historyNextCursor: prefetch && get().historyRequestKey !== requestKey ? get().historyNextCursor : cachedNextCursor,
          historyPageSize: prefetch && get().historyRequestKey !== requestKey ? get().historyPageSize : cachedPageSize,
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_history_days_cache_hit',
        }
      );

      return cachedHistoryDays;
    }

    if (!prefetch) {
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
    }

    try {
      let normalizedDays = [];
      let hasMore = false;
      let nextCursor = null;
      let pageSize = HISTORY_PAGE_SIZE_DEFAULT;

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
          historyDays: prefetch && state.historyRequestKey !== requestKey ? state.historyDays : normalizedDays,
          historyLoading: prefetch ? state.historyLoading : false,
          historyLoadingMore: prefetch ? state.historyLoadingMore : false,
          historyError: prefetch ? state.historyError : '',
          historyRequestKey: prefetch && state.historyRequestKey !== requestKey ? state.historyRequestKey : requestKey,
          historyLastFetchedAt: prefetch && state.historyRequestKey !== requestKey ? state.historyLastFetchedAt : fetchedAt,
          historyHasMore: prefetch && state.historyRequestKey !== requestKey ? state.historyHasMore : hasMore,
          historyNextCursor: prefetch && state.historyRequestKey !== requestKey ? state.historyNextCursor : nextCursor,
          historyPageSize: prefetch && state.historyRequestKey !== requestKey ? state.historyPageSize : pageSize,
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
          actionName: prefetch ? 'load_history_days_prefetch_success' : 'load_history_days_success',
        }
      );

      if (!prefetch) {
        trackEvent(analyticsEvents.historyLoaded, {
          daysLoaded: normalizedDays.length,
          limit: normalizedLimit,
          hasMore,
        });
      }

      return normalizedDays;
    } catch (error) {
      reportError(error, {
        area: 'history',
        action: prefetch ? 'load_history_days_prefetch' : 'load_history_days',
        limit: normalizedLimit,
      });

      if (!prefetch) {
        trackEvent(analyticsEvents.historyLoadFailed, {
          limit: normalizedLimit,
        });
      }

      safeSetStoreState(
        set,
        {
          historyLoading: prefetch ? get().historyLoading : false,
          historyLoadingMore: prefetch ? get().historyLoadingMore : false,
          historyError: get().historyError,
        },
        {
          storeName: 'dailyLogStore',
          actionName: prefetch
            ? 'load_history_days_prefetch_failure'
            : 'load_history_days_failure',
        }
      );

      if (options?.throwOnError) {
        throw error;
      }

      return cachedHistoryDays;
    }
  },


  loadCoachingHistoryDays: async (uid, options = {}) => {
    const requestUid = String(uid || '').trim();
    if (!requestUid) return [];

    const todayKey = String(options?.todayKey || getTodayKey()).trim() || getTodayKey();
    const coachingRange = buildBrainCoachingWindow(todayKey);
    const requestKey = getHistoryCacheRequestKey(
      requestUid,
      coachingRange.days,
      {
        startDayKey: coachingRange.startDate,
        endDayKey: coachingRange.endDate,
      }
    );
    const current = get();

    if (
      !options?.force
      && current.coachingHistoryLoaded
      && current.coachingHistoryUserId === requestUid
      && current.coachingHistoryRequestKey === requestKey
      && isFresh(current.coachingHistoryLastFetchedAt)
    ) {
      return current.coachingHistoryDays;
    }

    const isUserSwitch = Boolean(
      current.coachingHistoryUserId
      && current.coachingHistoryUserId !== requestUid
    );
    const isRangeSwitch = Boolean(
      current.coachingHistoryRequestKey
      && current.coachingHistoryRequestKey !== requestKey
    );
    const shouldIsolateCurrentState = isUserSwitch || isRangeSwitch;
    const hadUsableCoachingHistory = Boolean(
      current.coachingHistoryLoaded
      && current.coachingHistoryUserId === requestUid
      && current.coachingHistoryRequestKey === requestKey
      && current.coachingHistoryRange?.endDate === todayKey
    );
    const requestGeneration = Number(current.coachingHistoryRequestGeneration || 0) + 1;
    const activeRequestId = `${requestUid}::${requestKey}::${requestGeneration}`;

    safeSetStoreState(
      set,
      {
        coachingHistoryDays: shouldIsolateCurrentState ? [] : current.coachingHistoryDays,
        coachingHistoryRange: shouldIsolateCurrentState ? null : current.coachingHistoryRange,
        coachingHistoryRequestKey: shouldIsolateCurrentState ? '' : current.coachingHistoryRequestKey,
        coachingHistoryActiveRequestId: activeRequestId,
        coachingHistoryRequestGeneration: requestGeneration,
        coachingHistoryUserId: requestUid,
        coachingHistoryLoading: true,
        coachingHistoryLoaded: shouldIsolateCurrentState ? false : current.coachingHistoryLoaded,
        coachingHistoryError: '',
        coachingHistoryLastFetchedAt: shouldIsolateCurrentState ? 0 : current.coachingHistoryLastFetchedAt,
      },
      {
        storeName: 'dailyLogStore',
        actionName: 'load_coaching_history_start',
      }
    );

    try {
      const days = await get().loadHistoryDays(requestUid, coachingRange.days, {
        force: Boolean(options?.force),
        prefetch: true,
        startDayKey: coachingRange.startDate,
        endDayKey: coachingRange.endDate,
        throwOnError: true,
      });
      const fetchedAt = now();

      if (get().coachingHistoryActiveRequestId !== activeRequestId) {
        return Array.isArray(days) ? days : [];
      }

      safeSetStoreState(
        set,
        {
          coachingHistoryDays: Array.isArray(days) ? days : [],
          coachingHistoryRange: coachingRange,
          coachingHistoryRequestKey: requestKey,
          coachingHistoryActiveRequestId: '',
          coachingHistoryUserId: requestUid,
          coachingHistoryLoading: false,
          coachingHistoryLoaded: true,
          coachingHistoryError: '',
          coachingHistoryLastFetchedAt: fetchedAt,
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_coaching_history_success',
        }
      );

      return Array.isArray(days) ? days : [];
    } catch (error) {
      if (get().coachingHistoryActiveRequestId !== activeRequestId) {
        return [];
      }

      reportError(error, {
        area: 'brain_coaching_window',
        action: 'load_coaching_history',
      });

      safeSetStoreState(
        set,
        {
          coachingHistoryActiveRequestId: '',
          coachingHistoryLoading: false,
          coachingHistoryLoaded: hadUsableCoachingHistory,
          coachingHistoryError: getUserFacingNetworkMessage(
            error,
            'Unable to refresh coaching history right now.'
          ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'load_coaching_history_failure',
        }
      );

      return get().coachingHistoryUserId === requestUid
        ? get().coachingHistoryDays
        : [];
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
    const requestRange = parseHistoryCacheRequestKey(requestKey);

    if (requestRange.uid && requestRange.uid !== String(uid)) {
      return [];
    }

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
        startDayKey: requestRange.startDayKey || null,
        endDayKey: requestRange.endDayKey || null,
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
          historyError: get().historyError,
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
    const prefetch = Boolean(options?.prefetch || options?.quiet);
    const existingEntries = get().historyEntriesByDay[dayId] || [];
    const cacheTimestamp = get().historyEntriesLastFetchedAtByDay[dayId];
    const shouldUseCache = !force && Boolean(cacheTimestamp) && isFresh(cacheTimestamp);

    if (shouldUseCache) {
      return existingEntries;
    }

    if (!prefetch) {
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
    }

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
          historyEntriesLoadingByDay: prefetch
            ? state.historyEntriesLoadingByDay
            : {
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
          actionName: prefetch
            ? 'load_history_entries_prefetch_success'
            : 'load_history_entries_success',
        }
      );

      return entries;
    } catch (error) {
      reportError(error, {
        area: 'history',
        action: prefetch ? 'load_history_entries_prefetch' : 'load_history_entries',
        dayId,
      });

      safeSetStoreState(
        set,
        (state) => ({
          historyError: state.historyError,
          historyEntriesLoadingByDay: prefetch
            ? state.historyEntriesLoadingByDay
            : {
                ...state.historyEntriesLoadingByDay,
                [dayId]: false,
              },
        }),
        {
          storeName: 'dailyLogStore',
          actionName: prefetch
            ? 'load_history_entries_prefetch_failure'
            : 'load_history_entries_failure',
        }
      );

      return existingEntries;
    }
  },

  };
}
