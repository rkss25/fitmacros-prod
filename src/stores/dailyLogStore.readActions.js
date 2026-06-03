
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
    reconcileAutoLogEntries,
    getTodayKey,
    computeEnginePhysiology,
    getEngineLoggingStreak,
    buildAutoLogTemplateStateSignature,
    buildNextAutoLogStateAfterPass,
    resolveAutoLogSessionPlan,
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
    shouldSyncSelectedDay,
    touchHistoryCacheTimestamps,
    upsertHistorySummary,
    upsertHistorySummaryInCaches,
    writeHistoryDaysToCache,
    HISTORY_PAGE_SIZE_DEFAULT,
    saveUserAutoLogState,
    useProfileStore,
  } = deps;


  function getDailyContextSnapshot(dayId, profileRecord = null) {
    const resolvedProfileRecord =
      profileRecord || useProfileStore?.getState?.().profile || {};
    const profile = resolvedProfileRecord?.profile || {};
    const activeTarget = resolvedProfileRecord?.activeTarget || null;
    const physiology = computeEnginePhysiology(profile);

    return buildDailyContextSnapshot({
      dayId,
      activeTarget,
      physiology,
      profile,
    });
  }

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
          todayError:
            !quiet && (isSelectedDayContext || isTodayContext)
              ? getUserFacingNetworkMessage(
                  error,
                  'Unable to load the day summary.'
                )
              : state.todayError,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: quiet
            ? 'load_day_summary_background_failure'
            : 'load_day_summary_failure',
        }
      );

      return null;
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
          todayError:
            !quiet && (isSelectedDayContext || isTodayContext)
              ? getUserFacingNetworkMessage(
                  error,
                  'Unable to load day entries.'
                )
              : state.todayError,
        }),
        {
          storeName: 'dailyLogStore',
          actionName: quiet
            ? 'load_day_entries_background_failure'
            : 'load_day_entries_failure',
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
    const hasQueuedMaintenance = Boolean(
      currentState.autoLogMaintenanceQueued ||
        options?.profile?.autoLog?.pendingDayKeys?.length ||
        options?.profile?.autoLog?.unresolvedDayKeys?.length
    );
    const hasEnabledAutoLogTemplate = Boolean(templateStateSignature);

    if (currentState.autoLogReconciling) {
      return { createdEntries: [], skipped: true };
    }

    if (!requestedPremiumState || !hasEnabledAutoLogTemplate) {
      safeSetStoreState(
        set,
        {
          autoLogReconciling: false,
          autoLogError: '',
          lastAutoLogReconciledDayKey: todayKey,
          lastAutoLogReconciledPremiumState: requestedPremiumState,
          lastAutoLogReconciledTemplateStateSignature: templateStateSignature,
          autoLogMaintenanceQueued: false,
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'reconcile_auto_logs_gate_skipped',
        }
      );

      return {
        createdEntries: [],
        skipped: true,
        gated: true,
      };
    }

    if (currentState.autoLogPermissionDeniedForSession) {
      safeSetStoreState(
        set,
        {
          autoLogReconciling: false,
          autoLogError: '',
          autoLogMaintenanceQueued: false,
        },
        {
          storeName: 'dailyLogStore',
          actionName: 'reconcile_auto_logs_permission_skipped',
        }
      );

      return {
        createdEntries: [],
        skipped: true,
        permissionDenied: true,
      };
    }

    if (
      !hasQueuedMaintenance &&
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
      const sessionPlan = resolveAutoLogSessionPlan(
        autoLogState,
        todayKey,
        undefined,
        {
          isPremium,
          effectiveHistoryDays: options.effectiveHistoryDays,
          templateStateSignature,
        }
      );
      const dayKeys = sessionPlan.dayKeysForThisPass;
      if (!dayKeys.length) {
        safeSetStoreState(
          set,
          {
            autoLogReconciling: false,
            autoLogError: '',
            lastAutoLogReconciledDayKey: todayKey,
            lastAutoLogReconciledPremiumState: isPremium,
            lastAutoLogReconciledTemplateStateSignature: templateStateSignature,
            autoLogMaintenanceQueued: Boolean(sessionPlan.queuedDayKeys?.length),
          },
          {
            storeName: 'dailyLogStore',
            actionName: 'reconcile_auto_logs_no_due_days',
          }
        );

        return {
          createdEntries: [],
          skipped: true,
          hasMore: Boolean(sessionPlan.queuedDayKeys?.length),
        };
      }

      const result = await reconcileAutoLogEntries(uid, templates, {
        autoLog: autoLogState,
        dayKeys,
        todayKey,
        contextSnapshot: getDailyContextSnapshot(todayKey, profileRecord),
      });
      const createdEntries = Array.isArray(result?.createdEntries)
        ? result.createdEntries
        : [];
      const nextAutoLogState = buildNextAutoLogStateAfterPass(
        autoLogState,
        sessionPlan,
        {
          processedDayKeys: dayKeys,
          unresolvedDayKeys: Array.isArray(result?.unresolvedDayKeys)
            ? result.unresolvedDayKeys
            : [],
        },
        todayKey,
        {
          isPremium,
          templateStateSignature,
        }
      );
      const savedAutoLogState = await saveUserAutoLogState(uid, nextAutoLogState);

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
            autoLogMaintenanceQueued: Boolean(savedAutoLogState?.pendingDayKeys?.length),
          };

          for (const createdResult of createdEntries) {
            const targetDayId = String(createdResult?.dayId || '').trim();
            const createdEntry = normalizeDayEntry(createdResult?.entry);
            const nextSummary = normalizeDaySummary(createdResult?.summary);

            if (!targetDayId || !createdEntry || !nextSummary) {
              continue;
            }

            nextState.historyEntriesByDay = {
              ...(nextState.historyEntriesByDay || state.historyEntriesByDay || {}),
              [targetDayId]: [
                createdEntry,
                ...((nextState.historyEntriesByDay || state.historyEntriesByDay || {})[
                  targetDayId
                ] || []).filter((item) => item.id !== createdEntry.id),
              ],
            };
            nextState.historyEntriesLastFetchedAtByDay = {
              ...(nextState.historyEntriesLastFetchedAtByDay ||
                state.historyEntriesLastFetchedAtByDay || {}),
              [targetDayId]: fetchedAt,
            };
            nextState.daySummaryLastFetchedAtByDay = {
              ...(nextState.daySummaryLastFetchedAtByDay ||
                state.daySummaryLastFetchedAtByDay || {}),
              [targetDayId]: fetchedAt,
            };
            nextState.historyDays = sortDaySummaries(
              upsertHistorySummary(
                nextState.historyDays || state.historyDays || [],
                nextSummary
              )
            );
            nextState.historyDaysByRequestKey = upsertHistorySummaryInCaches(
              nextState.historyDaysByRequestKey ||
                state.historyDaysByRequestKey || {},
              nextSummary
            );
            nextState.historyLastFetchedAtByRequestKey =
              touchHistoryCacheTimestamps(
                nextState.historyLastFetchedAtByRequestKey ||
                  state.historyLastFetchedAtByRequestKey || {},
                fetchedAt
              );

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
        hasMore: Boolean(savedAutoLogState?.pendingDayKeys?.length),
      };
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        safeSetStoreState(
          set,
          {
            autoLogReconciling: false,
            autoLogError: '',
            autoLogMaintenanceQueued: false,
            autoLogPermissionDeniedForSession: true,
          },
          {
            storeName: 'dailyLogStore',
            actionName: 'reconcile_auto_logs_permission_denied_skipped',
          }
        );

        return {
          createdEntries: [],
          skipped: true,
          permissionDenied: true,
        };
      }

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
    const prefetch = Boolean(options?.prefetch || options?.quiet);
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
          historyError: prefetch
            ? get().historyError
            : getUserFacingNetworkMessage(
                error,
                'Unable to load history.'
              ),
        },
        {
          storeName: 'dailyLogStore',
          actionName: prefetch
            ? 'load_history_days_prefetch_failure'
            : 'load_history_days_failure',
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
          historyError: prefetch
            ? state.historyError
            : getUserFacingNetworkMessage(
                error,
                'Unable to load entries for the selected day.'
              ),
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

      return [];
    }
  },

  };
}
