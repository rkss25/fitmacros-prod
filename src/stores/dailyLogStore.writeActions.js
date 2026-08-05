
const PENDING_LOG_ACTION_IDS_STORAGE_KEY = 'fitmacros.dailyLog.pendingLogActionIds.v1';
const PENDING_LOG_ACTION_ID_TTL_MS = 24 * 60 * 60 * 1000;

function nowMs() {
  return Date.now();
}

function shouldUpdateSelectedHistory(state = {}, dayId = '', includesDay = () => false) {
  return Boolean(
    state.historyRequestKey
    && includesDay(state.historyRequestKey, dayId)
  );
}

function createClientActionId() {
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `manual-log-${nowMs().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}


function normalizeRequestKeyPart(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function buildFoodImageRequestKey(foodImage = null) {
  if (!foodImage || typeof foodImage !== 'object') {
    return 'no-image';
  }

  return [
    foodImage.source || '',
    foodImage.storagePath || '',
    foodImage.contentType || '',
    foodImage.width || 0,
    foodImage.height || 0,
    foodImage.sizeBytes || 0,
  ].map((part) => normalizeRequestKeyPart(part, '0')).join(':');
}

function buildCustomEntryRequestFingerprint(entryInput = {}) {
  return [
    normalizeRequestKeyPart(entryInput.category, 'meal'),
    normalizeRequestKeyPart(entryInput.templateName || entryInput.name, 'Meal'),
    normalizeRequestKeyPart(entryInput.description),
    normalizeRequestKeyPart(entryInput.servings, '1'),
    normalizeRequestKeyPart(entryInput.kcal, '0'),
    normalizeRequestKeyPart(entryInput.proteinG, '0'),
    normalizeRequestKeyPart(entryInput.carbsG, '0'),
    normalizeRequestKeyPart(entryInput.fatG, '0'),
    normalizeRequestKeyPart(entryInput.foodIconId),
    buildFoodImageRequestKey(entryInput.foodImage),
  ].join('::');
}

function readPendingLogActionIds() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }

  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(PENDING_LOG_ACTION_IDS_STORAGE_KEY) || '{}'
    );

    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePendingLogActionIds(nextMap) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(
      PENDING_LOG_ACTION_IDS_STORAGE_KEY,
      JSON.stringify(nextMap)
    );
  } catch {
    // Ignore storage failures. In-memory request de-duping still protects in-flight submits.
  }
}

function prunePendingLogActionIds(pendingMap, timestamp = nowMs()) {
  return Object.fromEntries(
    Object.entries(pendingMap || {}).filter(([, value]) => {
      const createdAt = Number(value?.createdAt || 0);
      return value?.clientActionId && timestamp - createdAt <= PENDING_LOG_ACTION_ID_TTL_MS;
    })
  );
}

function getOrCreatePendingLogActionId(requestKey) {
  const safeRequestKey = String(requestKey || '').trim();
  if (!safeRequestKey) {
    return createClientActionId();
  }

  const timestamp = nowMs();
  const pendingMap = prunePendingLogActionIds(readPendingLogActionIds(), timestamp);
  const existing = pendingMap[safeRequestKey]?.clientActionId;

  if (existing) {
    pendingMap[safeRequestKey] = {
      ...pendingMap[safeRequestKey],
      lastUsedAt: timestamp,
    };
    writePendingLogActionIds(pendingMap);
    return existing;
  }

  const clientActionId = createClientActionId();
  pendingMap[safeRequestKey] = {
    clientActionId,
    createdAt: timestamp,
    lastUsedAt: timestamp,
  };
  writePendingLogActionIds(pendingMap);
  return clientActionId;
}

function clearPendingLogActionId(requestKey) {
  const safeRequestKey = String(requestKey || '').trim();
  if (!safeRequestKey) {
    return;
  }

  const pendingMap = readPendingLogActionIds();
  if (!pendingMap[safeRequestKey]) {
    return;
  }

  delete pendingMap[safeRequestKey];
  writePendingLogActionIds(prunePendingLogActionIds(pendingMap));
}

export function createDailyLogWriteActions({ set, get, deps }) {
  const {
    logEntryFromTemplate,
    logCustomDayEntry,
    deleteDayEntry,
    upsertDayAdjustment,
    getTodayKey,
    computeEnginePhysiology,
    getEngineLoggingStreak,
    historyRequestIncludesDay,
    ENTRY_SOURCE_TYPES,
    buildDailyContextSnapshot,
    normalizeDayEntry,
    normalizeDaySummary,
    getUserFacingNetworkMessage,
    reportError,
    trackEvent,
    analyticsEvents,
    safeSetStoreState,
    now,
    reconcileHistoryCacheTimestampsAfterRemoval,
    removeHistorySummary,
    removeHistorySummaryFromCaches,
    shouldSyncSelectedDay,
    touchHistoryCacheTimestamps,
    upsertHistorySummary,
    upsertHistorySummaryInCaches,
    buildInitialDailyLogState,
    useProfileStore,
  } = deps;


  function getDailyContextSnapshot(dayId) {
    const profileRecord = useProfileStore?.getState?.().profile || {};
    const profile = profileRecord?.profile || {};
    const activeTarget = profileRecord?.activeTarget || null;
    const physiology = computeEnginePhysiology(profile);

    return buildDailyContextSnapshot({
      dayId,
      activeTarget,
      physiology,
      profile,
    });
  }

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
    return getEngineLoggingStreak(historyDays, targetDayId);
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

  return {
  logFromTemplate: async (
    uid,
    template,
    servings = 1,
    dayId = getTodayKey(),
    options = {}
  ) => {
    if (!uid || !template) return null;

    const targetDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
    const source = options?.source || ENTRY_SOURCE_TYPES.MANUAL;
    const requestKey = [
      uid,
      targetDayId,
      template.id || template.name || 'meal',
      servings,
      source,
      buildFoodImageRequestKey(template.foodImage || template.templateSnapshot?.foodImage || null),
    ].join('::');
    const clientActionId = options?.clientActionId || getOrCreatePendingLogActionId(requestKey);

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
          source,
          clientActionId,
          contextSnapshot: getDailyContextSnapshot(targetDayId),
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
            historyDays: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            ) && nextSummary
              ? upsertHistorySummary(state.historyDays, nextSummary)
              : state.historyDays,
            coachingHistoryDays: nextSummary && state.coachingHistoryRequestKey && historyRequestIncludesDay(
              state.coachingHistoryRequestKey,
              targetDayId
            )
              ? upsertHistorySummary(state.coachingHistoryDays, nextSummary)
              : state.coachingHistoryDays,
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
            historyLastFetchedAt: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            )
              ? fetchedAt
              : state.historyLastFetchedAt,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt,
              targetDayId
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
      clearPendingLogActionId(requestKey);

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
    const source = entryInput.source || ENTRY_SOURCE_TYPES.MANUAL;
    const requestKey = [
      uid,
      targetDayId,
      normalizedName,
      source,
      buildCustomEntryRequestFingerprint(entryInput),
    ].join('::');
    const clientActionId = getOrCreatePendingLogActionId(requestKey);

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
      const result = await logCustomDayEntry(uid, entryInput, targetDayId, {
        clientActionId,
        contextSnapshot: getDailyContextSnapshot(targetDayId),
      });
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
            historyDays: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            ) && nextSummary
              ? upsertHistorySummary(state.historyDays, nextSummary)
              : state.historyDays,
            coachingHistoryDays: nextSummary && state.coachingHistoryRequestKey && historyRequestIncludesDay(
              state.coachingHistoryRequestKey,
              targetDayId
            )
              ? upsertHistorySummary(state.coachingHistoryDays, nextSummary)
              : state.coachingHistoryDays,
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
            historyLastFetchedAt: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            )
              ? fetchedAt
              : state.historyLastFetchedAt,
            historyLastFetchedAtByRequestKey: touchHistoryCacheTimestamps(
              state.historyLastFetchedAtByRequestKey,
              fetchedAt,
              targetDayId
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
      clearPendingLogActionId(requestKey);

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
      const result = await upsertDayAdjustment(uid, targetTotals, targetDayId, { contextSnapshot: getDailyContextSnapshot(targetDayId) });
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
          const nextHistoryDaysByRequestKey = nextSummary
            ? upsertHistorySummaryInCaches(state.historyDaysByRequestKey, nextSummary)
            : removeHistorySummaryFromCaches(state.historyDaysByRequestKey, targetDayId);
          const nextHistoryLastFetchedAtByRequestKey = nextSummary
            ? touchHistoryCacheTimestamps(
                state.historyLastFetchedAtByRequestKey,
                fetchedAt,
                targetDayId
              )
            : reconcileHistoryCacheTimestampsAfterRemoval(
                state.historyLastFetchedAtByRequestKey,
                nextHistoryDaysByRequestKey,
                state.historyHasMoreByRequestKey,
                fetchedAt,
                targetDayId
              );

          const nextState = {
            entryLogging: false,
            activeLogRequestKey: '',
            todayError: '',
            historyDays: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            )
              ? nextSummary
                ? upsertHistorySummary(state.historyDays, nextSummary)
                : removeHistorySummary(state.historyDays, targetDayId)
              : state.historyDays,
            coachingHistoryDays: state.coachingHistoryRequestKey && historyRequestIncludesDay(
              state.coachingHistoryRequestKey,
              targetDayId
            )
              ? nextSummary
                ? upsertHistorySummary(state.coachingHistoryDays, nextSummary)
                : removeHistorySummary(state.coachingHistoryDays, targetDayId)
              : state.coachingHistoryDays,
            historyDaysByRequestKey: nextHistoryDaysByRequestKey,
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
            historyLastFetchedAt: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            )
              ? (nextHistoryLastFetchedAtByRequestKey[state.historyRequestKey] ?? fetchedAt)
              : state.historyLastFetchedAt,
            historyLastFetchedAtByRequestKey: nextHistoryLastFetchedAtByRequestKey,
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
          const nextHistoryDaysByRequestKey = nextSummary
            ? upsertHistorySummaryInCaches(state.historyDaysByRequestKey, nextSummary)
            : removeHistorySummaryFromCaches(state.historyDaysByRequestKey, targetDayId);
          const nextHistoryLastFetchedAtByRequestKey = nextSummary
            ? touchHistoryCacheTimestamps(
                state.historyLastFetchedAtByRequestKey,
                fetchedAt,
                targetDayId
              )
            : reconcileHistoryCacheTimestampsAfterRemoval(
                state.historyLastFetchedAtByRequestKey,
                nextHistoryDaysByRequestKey,
                state.historyHasMoreByRequestKey,
                fetchedAt,
                targetDayId
              );
          const nextState = {
            entryDeleting: false,
            activeDeleteEntryId: '',
            todayError: '',
            historyDays: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            )
              ? nextSummary
                ? upsertHistorySummary(state.historyDays, nextSummary)
                : removeHistorySummary(state.historyDays, targetDayId)
              : state.historyDays,
            coachingHistoryDays: state.coachingHistoryRequestKey && historyRequestIncludesDay(
              state.coachingHistoryRequestKey,
              targetDayId
            )
              ? nextSummary
                ? upsertHistorySummary(state.coachingHistoryDays, nextSummary)
                : removeHistorySummary(state.coachingHistoryDays, targetDayId)
              : state.coachingHistoryDays,
            historyDaysByRequestKey: nextHistoryDaysByRequestKey,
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
            historyLastFetchedAt: shouldUpdateSelectedHistory(
              state,
              targetDayId,
              historyRequestIncludesDay
            )
              ? (nextHistoryLastFetchedAtByRequestKey[state.historyRequestKey] ?? fetchedAt)
              : state.historyLastFetchedAt,
            historyLastFetchedAtByRequestKey: nextHistoryLastFetchedAtByRequestKey,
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

  };
}
