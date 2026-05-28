import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AUTO_LOG_SLOT_STATUS,
  buildAutoLogPlan,
  normalizeAutoLogState,
} from '../../../domain/autoLog';
import {
  DAILY_ADJUSTMENT_ENTRY_ID,
  areTemplateSnapshotsEqual,
  buildAdjustmentEntry,
  buildDaySummary,
  buildLoggedEntryFromTemplate,
  computeAdjustmentDeltaTotals,
  getEntryTotals,
  isZeroDayTotals,
  mergeDayTotals,
  normalizeDailyContextSnapshot,
  normalizeDayEntry,
  normalizeDayTotals,
  sanitizeDayEntryForWrite,
  sortDaySummaries,
} from '../../../domain/dailyLogs';
import { runResilientWrite } from '../../network/resilientFirestore';
import {
  createPerformanceTimer,
  trackPerformanceEvent,
} from '../../observability/performanceMetrics';
import { runResilientRead } from '../../network/resilientReads';
import { criticalReadPolicies } from '../../network/readPolicy';
import { getTodayKey } from '../../utils/date';
import { buildAutoLogTimestampForDay } from '../../../domain/templates';
import {
  CLIENT_MUTATION_SCOPES,
  buildAutoLogSlotPayload,
  buildDailyLogEntryPayload,
  buildDailyLogSummaryPayload,
  buildSchemaMetadata,
} from '../securityContract';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from '../schemaCompatibility';
import { db } from '../client';

const HISTORY_PAGE_SIZE_DEFAULT = 30;
const HISTORY_PAGE_SIZE_MAX = 120;

function normalizeHistoryPageSize(pageSize) {
  const parsedValue = Number(pageSize);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return HISTORY_PAGE_SIZE_DEFAULT;
  }

  return Math.min(Math.round(parsedValue), HISTORY_PAGE_SIZE_MAX);
}

function getDayRef(uid, dayId) {
  return doc(db, 'users', uid, 'daily_logs', dayId);
}

function getEntriesCollectionRef(uid, dayId) {
  return collection(db, 'users', uid, 'daily_logs', dayId, 'entries');
}

function getAutoLogSlotsCollectionRef(uid) {
  return collection(db, 'users', uid, 'auto_log_slots');
}

function getAutoLogSlotRef(uid, slotKey) {
  return doc(db, 'users', uid, 'auto_log_slots', slotKey);
}

function buildAutoLoggedAt(dayId, template = {}) {
  return buildAutoLogTimestampForDay(dayId, template);
}


export function buildAutoLogEntryWritePayload(entry) {
  const normalizedEntry = sanitizeDayEntryForWrite(normalizeDayEntry(entry) || entry);
  const loggedAtValue = normalizedEntry?.loggedAt || entry?.loggedAt || null;

  return {
    ...buildDailyLogEntryPayload(normalizedEntry),
    loggedAt: loggedAtValue || serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function getDaySummary(uid, dayId = getTodayKey()) {
  return runResilientRead({
    operationName: 'get_day_summary',
    dedupeKeyParts: [uid, dayId],
    fallbackMessage: 'Unable to load the day summary.',
    ...criticalReadPolicies.getDaySummary,
    action: async () => {
      const ref = getDayRef(uid, dayId);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        return null;
      }

      return normalizeDailyLogSummaryForRead({
        id: snap.id,
        ...snap.data(),
      });
    },
  });
}

export async function listDayEntries(uid, dayId = getTodayKey()) {
  return runResilientRead({
    operationName: 'list_day_entries',
    dedupeKeyParts: [uid, dayId],
    fallbackMessage: 'Unable to load day entries.',
    ...criticalReadPolicies.listDayEntries,
    action: async () => {
      const ref = getEntriesCollectionRef(uid, dayId);
      const q = query(ref, orderBy('loggedAt', 'desc'));
      const snap = await getDocs(q);

      return snap.docs
        .map((d) =>
          normalizeDailyLogEntryForRead({
            id: d.id,
            ...d.data(),
          })
        )
        .filter(Boolean);
    },
  });
}

export async function listDailySummariesPage(uid, options = {}) {
  const pageSize = normalizeHistoryPageSize(options.pageSize);
  const cursor = String(options.cursor || '').trim() || null;
  const startDayKey = String(options.startDayKey || '').trim() || null;
  const endDayKey = String(options.endDayKey || '').trim() || null;

  return runResilientRead({
    operationName: 'list_daily_summaries_page',
    dedupeKeyParts: [uid, pageSize, cursor, startDayKey, endDayKey],
    fallbackMessage: 'Unable to load history.',
    allowFallbackOnNetworkError: true,
    fallbackValue: {
      days: [],
      nextCursor: null,
      hasMore: false,
      pageSize,
    },
    action: async () => {
      const ref = collection(db, 'users', uid, 'daily_logs');
      const queryParts = [ref, orderBy('dayId', 'desc')];

      // When an explicit date range is supplied (e.g. for the dashboard
      // 7-day trend cards), filter by that range using the user's local
      // day keys. This avoids timezone drift where a plain limit(N) would
      // return the N most-recently-logged docs, which may not align with
      // the chart's local-time window.
      if (startDayKey) {
        queryParts.push(where('dayId', '>=', startDayKey));
      }
      if (endDayKey) {
        queryParts.push(where('dayId', '<=', endDayKey));
      }

      if (cursor) {
        queryParts.push(startAfter(cursor));
      }

      queryParts.push(limit(pageSize + 1));

      const snap = await getDocs(query(...queryParts));
      const normalizedDays = snap.docs
        .map((d) =>
          normalizeDailyLogSummaryForRead({
            id: d.id,
            ...d.data(),
          })
        )
        .filter(Boolean);

      const hasMore = normalizedDays.length > pageSize;
      const pageDays = hasMore
        ? normalizedDays.slice(0, pageSize)
        : normalizedDays;
      const nextCursor = hasMore
        ? String(pageDays[pageDays.length - 1]?.dayId || '').trim() || null
        : null;

      return {
        days: sortDaySummaries(pageDays),
        nextCursor,
        hasMore,
        pageSize,
      };
    },
  });
}

export async function listDailySummaries(uid, limitDays) {
  if (limitDays == null) {
    let mergedDays = [];
    let cursor = null;
    let hasMore = true;

    while (hasMore) {
      const page = await listDailySummariesPage(uid, {
        pageSize: HISTORY_PAGE_SIZE_DEFAULT,
        cursor,
      });

      mergedDays = sortDaySummaries([...mergedDays, ...page.days]);
      cursor = page.nextCursor;
      hasMore = page.hasMore && Boolean(page.nextCursor);
    }

    return mergedDays;
  }

  const page = await listDailySummariesPage(uid, {
    pageSize: limitDays,
  });

  return page.days;
}


export async function hasLoggedAtLeastNFoodEntries(uid, minimumEntries = 5) {
  const safeMinimumEntries = Math.max(1, Math.round(Number(minimumEntries || 0)));

  if (!uid || safeMinimumEntries <= 0) {
    return false;
  }

  let cursor = null;
  let hasMore = true;
  let totalEntries = 0;

  while (hasMore) {
    const page = await listDailySummariesPage(uid, {
      pageSize: HISTORY_PAGE_SIZE_DEFAULT,
      cursor,
    });

    totalEntries += page.days.reduce(
      (sum, day) => sum + Math.max(0, Number(day?.entryCount || 0)),
      0
    );

    if (totalEntries >= safeMinimumEntries) {
      return true;
    }

    cursor = page.nextCursor;
    hasMore = Boolean(page.hasMore && page.nextCursor);
  }

  return false;
}


function resolveDailyContextSnapshot(contextSnapshot = null, currentSummary = null) {
  return normalizeDailyContextSnapshot(contextSnapshot)
    || normalizeDailyContextSnapshot(currentSummary?.contextSnapshot || null);
}

function buildSummaryWritePayload(dayId, totals, entryCount, contextSnapshot = null) {
  return buildDailyLogSummaryPayload(
    dayId,
    totals,
    entryCount,
    normalizeDailyContextSnapshot(contextSnapshot)
  );
}

function buildLoggedEntryResult(entryRefId, createdEntry, optimisticLoggedAt) {
  return normalizeDailyLogEntryForRead({
    id: entryRefId,
    ...createdEntry,
    loggedAt: optimisticLoggedAt,
    createdAt: optimisticLoggedAt,
    updatedAt: optimisticLoggedAt,
  });
}

function buildNextSummaryPayload(
  dayRef,
  safeDayId,
  currentSummary,
  createdEntry,
  contextSnapshot = null
) {
  const nextTotals = mergeDayTotals(
    currentSummary?.totals,
    getEntryTotals(createdEntry),
    'add'
  );
  const nextEntryCount = Number(currentSummary?.entryCount || 0) + 1;

  const resolvedContextSnapshot = resolveDailyContextSnapshot(
    contextSnapshot,
    currentSummary
  );
  const nextSummaryPayload = {
    ...buildSummaryWritePayload(
      safeDayId,
      nextTotals,
      nextEntryCount,
      resolvedContextSnapshot
    ),
    updatedAt: serverTimestamp(),
  };

  if (!dayRef.exists()) {
    nextSummaryPayload.createdAt = serverTimestamp();
  }

  return { nextTotals, nextEntryCount, nextSummaryPayload };
}

function buildSummaryIncrementPatch(safeDayId, createdEntry, contextSnapshot = null) {
  const entryTotals = getEntryTotals(createdEntry);

  return {
    dayId: safeDayId,
    totals: {
      proteinG: increment(Number(entryTotals.proteinG || 0)),
      carbsG: increment(Number(entryTotals.carbsG || 0)),
      fatG: increment(Number(entryTotals.fatG || 0)),
      kcal: increment(Number(entryTotals.kcal || 0)),
    },
    entryCount: increment(1),
    updatedAt: serverTimestamp(),
    ...(normalizeDailyContextSnapshot(contextSnapshot)
      ? { contextSnapshot: normalizeDailyContextSnapshot(contextSnapshot) }
      : {}),
    ...buildSchemaMetadata(CLIENT_MUTATION_SCOPES.DAILY_LOG_SUMMARY),
  };
}

export async function logEntryFromTemplate(
  uid,
  template,
  servings = 1,
  dayId = getTodayKey(),
  options = {}
) {
  const safeDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
  const optimisticLoggedAt = new Date();
  const dayRef = getDayRef(uid, safeDayId);
  const entryRef = doc(getEntriesCollectionRef(uid, safeDayId));
  const createdEntry = sanitizeDayEntryForWrite(
    buildLoggedEntryFromTemplate(template, servings, {
      id: entryRef.id,
      source: options?.source,
      loggedAt: optimisticLoggedAt,
      createdAt: optimisticLoggedAt,
      updatedAt: optimisticLoggedAt,
    })
  );
  const cachedSummary = normalizeDailyLogSummaryForRead(
    options?.currentSummary || null
  );
  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);

  let nextSummary = null;

  await runResilientWrite({
    operationName: 'log_entry_from_template',
    dedupeKeyParts: [
      uid,
      safeDayId,
      template?.id || template?.name || 'meal',
      servings,
    ],
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'log_entry_from_template',
      metricName: 'daily_log_transaction_duration',
      dayId: safeDayId,
      source: options?.source || 'manual',
      templateId: template?.id || null,
    },
    action: async () => {
      if (cachedSummary?.dayId === safeDayId) {
        const nextTotals = mergeDayTotals(
          cachedSummary.totals,
          getEntryTotals(createdEntry),
          'add'
        );
        const nextEntryCount = Number(cachedSummary.entryCount || 0) + 1;
        const batch = writeBatch(db);

        batch.set(entryRef, {
          ...buildDailyLogEntryPayload(createdEntry),
          loggedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(dayRef, buildSummaryIncrementPatch(safeDayId, createdEntry, contextSnapshot), {
          merge: true,
        });

        await batch.commit();

        nextSummary = buildDaySummary(safeDayId, nextTotals, nextEntryCount, {
          id: safeDayId,
          updatedAt: optimisticLoggedAt,
          createdAt: cachedSummary.createdAt || null,
          contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, cachedSummary),
        });

        return;
      }

      await runTransaction(db, async (transaction) => {
        const daySnap = await transaction.get(dayRef);
        const currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(safeDayId);

        const { nextTotals, nextEntryCount, nextSummaryPayload } =
          buildNextSummaryPayload(
            daySnap,
            safeDayId,
            currentSummary,
            createdEntry,
            contextSnapshot
          );

        transaction.set(entryRef, buildAutoLogEntryWritePayload(createdEntry));

        transaction.set(dayRef, nextSummaryPayload, { merge: true });

        nextSummary = buildDaySummary(safeDayId, nextTotals, nextEntryCount, {
          id: safeDayId,
          contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
        });
      });
    },
  });

  return {
    entry: buildLoggedEntryResult(
      entryRef.id,
      createdEntry,
      optimisticLoggedAt
    ),
    summary: nextSummary,
  };
}

export async function logCustomDayEntry(
  uid,
  entryInput,
  dayId = getTodayKey(),
  options = {}
) {
  const safeDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
  const optimisticLoggedAt = new Date();
  const dayRef = getDayRef(uid, safeDayId);
  const entryRef = doc(getEntriesCollectionRef(uid, safeDayId));
  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);
  const createdEntry = sanitizeDayEntryForWrite({
    ...normalizeDayEntry(entryInput),
    id: entryRef.id,
    templateId: null,
    loggedAt: optimisticLoggedAt,
    createdAt: optimisticLoggedAt,
    updatedAt: optimisticLoggedAt,
  });

  let nextSummary = null;

  await runResilientWrite({
    operationName: 'log_custom_day_entry',
    dedupeKeyParts: [
      uid,
      safeDayId,
      createdEntry.templateName || 'meal',
      createdEntry.loggedAt?.valueOf?.() || optimisticLoggedAt.valueOf(),
    ],
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'log_custom_day_entry',
      metricName: 'daily_log_transaction_duration',
      dayId: safeDayId,
      entryName: createdEntry.templateName || 'Meal',
      source: createdEntry.source || 'manual',
    },
    action: () =>
      runTransaction(db, async (transaction) => {
        const daySnap = await transaction.get(dayRef);
        const currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(safeDayId);

        const { nextTotals, nextEntryCount, nextSummaryPayload } =
          buildNextSummaryPayload(
            daySnap,
            safeDayId,
            currentSummary,
            createdEntry,
            contextSnapshot
          );

        transaction.set(entryRef, {
          ...buildDailyLogEntryPayload(createdEntry),
          loggedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        transaction.set(dayRef, nextSummaryPayload, { merge: true });

        nextSummary = buildDaySummary(safeDayId, nextTotals, nextEntryCount, {
          id: safeDayId,
          contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
        });
      }),
  });

  return {
    entry: buildLoggedEntryResult(
      entryRef.id,
      createdEntry,
      optimisticLoggedAt
    ),
    summary: nextSummary,
  };
}

export async function upsertDayAdjustment(
  uid,
  targetTotals,
  dayId = getTodayKey(),
  options = {}
) {
  const safeDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
  const normalizedTargetTotals = normalizeDayTotals(targetTotals || {});
  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);
  const optimisticLoggedAt = new Date();
  const dayRef = getDayRef(uid, safeDayId);
  const entryRef = doc(
    db,
    'users',
    uid,
    'daily_logs',
    safeDayId,
    'entries',
    DAILY_ADJUSTMENT_ENTRY_ID
  );

  let nextSummary = null;
  let persistedResultEntry = null;
  let removedEntryId = '';

  await runResilientWrite({
    operationName: 'upsert_day_adjustment',
    dedupeKeyParts: [
      uid,
      safeDayId,
      normalizedTargetTotals.kcal,
      normalizedTargetTotals.proteinG,
      normalizedTargetTotals.carbsG,
      normalizedTargetTotals.fatG,
    ],
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'upsert_day_adjustment',
      metricName: 'daily_log_transaction_duration',
      dayId: safeDayId,
      source: 'adjustment',
    },
    action: () =>
      runTransaction(db, async (transaction) => {
        const [daySnap, adjustmentSnap] = await Promise.all([
          transaction.get(dayRef),
          transaction.get(entryRef),
        ]);

        const currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(safeDayId);
        const existingAdjustment = adjustmentSnap.exists()
          ? normalizeDailyLogEntryForRead({
              id: adjustmentSnap.id,
              ...adjustmentSnap.data(),
            })
          : null;
        const baseTotals = existingAdjustment
          ? mergeDayTotals(
              currentSummary?.totals,
              getEntryTotals(existingAdjustment),
              'subtract'
            )
          : normalizeDayTotals(currentSummary?.totals || {});
        const baseEntryCount = Math.max(
          Number(currentSummary?.entryCount || 0) -
            (existingAdjustment ? 1 : 0),
          0
        );
        const deltaTotals = computeAdjustmentDeltaTotals(
          normalizedTargetTotals,
          baseTotals
        );

        if (isZeroDayTotals(deltaTotals)) {
          if (existingAdjustment) {
            transaction.delete(entryRef);
            removedEntryId = existingAdjustment.id || DAILY_ADJUSTMENT_ENTRY_ID;
          }

          if (baseEntryCount === 0) {
            if (daySnap.exists()) {
              transaction.delete(dayRef);
            }
            nextSummary = null;
            persistedResultEntry = null;
            return;
          }

          transaction.set(
            dayRef,
            {
              ...buildSummaryWritePayload(
                safeDayId,
                baseTotals,
                baseEntryCount,
                resolveDailyContextSnapshot(contextSnapshot, currentSummary)
              ),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );

          nextSummary = buildDaySummary(safeDayId, baseTotals, baseEntryCount, {
            id: safeDayId,
            contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
          });
          persistedResultEntry = null;
          return;
        }

        const adjustmentEntry = sanitizeDayEntryForWrite(
          buildAdjustmentEntry(normalizedTargetTotals, baseTotals, {
            id: DAILY_ADJUSTMENT_ENTRY_ID,
            loggedAt: optimisticLoggedAt,
            createdAt: existingAdjustment?.createdAt || optimisticLoggedAt,
            updatedAt: optimisticLoggedAt,
          })
        );
        const nextEntryCount = baseEntryCount + 1;

        transaction.set(entryRef, {
          ...buildDailyLogEntryPayload(adjustmentEntry),
          loggedAt: serverTimestamp(),
          createdAt: adjustmentSnap.exists()
            ? adjustmentSnap.get('createdAt') || serverTimestamp()
            : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        transaction.set(
          dayRef,
          {
            ...buildSummaryWritePayload(
              safeDayId,
              normalizedTargetTotals,
              nextEntryCount,
              resolveDailyContextSnapshot(contextSnapshot, currentSummary)
            ),
            updatedAt: serverTimestamp(),
            ...(daySnap.exists() ? {} : { createdAt: serverTimestamp() }),
          },
          { merge: true }
        );

        nextSummary = buildDaySummary(
          safeDayId,
          normalizedTargetTotals,
          nextEntryCount,
          {
            id: safeDayId,
            contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
          }
        );
        persistedResultEntry = normalizeDailyLogEntryForRead({
          id: DAILY_ADJUSTMENT_ENTRY_ID,
          ...adjustmentEntry,
          loggedAt: optimisticLoggedAt,
          createdAt: existingAdjustment?.createdAt || optimisticLoggedAt,
          updatedAt: optimisticLoggedAt,
        });
      }),
  });

  return {
    entry: persistedResultEntry,
    removedEntryId,
    summary: nextSummary,
  };
}

export async function listAutoLogSlotsForDayRange(uid, startDayId, endDayId) {
  if (!uid || !startDayId || !endDayId) {
    return [];
  }

  return runResilientRead({
    operationName: 'list_auto_log_slots_for_day_range',
    dedupeKeyParts: [uid, startDayId, endDayId],
    fallbackMessage: 'Unable to reconcile recurring logs right now.',
    action: async () => {
      const ref = getAutoLogSlotsCollectionRef(uid);
      const q = query(
        ref,
        where('dayId', '>=', startDayId),
        where('dayId', '<=', endDayId),
        orderBy('dayId', 'asc')
      );
      const snap = await getDocs(q);

      return snap.docs.map((slotDoc) => ({
        id: slotDoc.id,
        ...slotDoc.data(),
      }));
    },
  });
}

function doesAutoLogEntryMatchTemplate(entry, template, dayId, slotKey) {
  const normalizedEntry = normalizeDayEntry(entry);

  if (!normalizedEntry) {
    return false;
  }

  const baselineLoggedAt = normalizedEntry.loggedAt || buildAutoLoggedAt(dayId, template);
  const expectedEntry = normalizeDayEntry(
    buildLoggedEntryFromTemplate(
      template,
      Number(template.defaultServings || 1),
      {
        id: normalizedEntry.id,
        source: 'auto_log',
        autoLogSlotKey: slotKey,
        autoLoggedForDayKey: dayId,
        loggedAt: baselineLoggedAt,
        createdAt: normalizedEntry.createdAt || baselineLoggedAt,
        updatedAt: normalizedEntry.updatedAt || baselineLoggedAt,
      }
    )
  );

  return (
    normalizedEntry.source === 'auto_log' &&
    normalizedEntry.autoLogSlotKey === slotKey &&
    normalizedEntry.autoLoggedForDayKey === dayId &&
    normalizedEntry.templateId === expectedEntry.templateId &&
    normalizedEntry.templateName === expectedEntry.templateName &&
    normalizedEntry.category === expectedEntry.category &&
    normalizedEntry.servings === expectedEntry.servings &&
    normalizedEntry.proteinG === expectedEntry.proteinG &&
    normalizedEntry.carbsG === expectedEntry.carbsG &&
    normalizedEntry.fatG === expectedEntry.fatG &&
    normalizedEntry.kcal === expectedEntry.kcal &&
    areTemplateSnapshotsEqual(
      normalizedEntry.templateSnapshot,
      expectedEntry.templateSnapshot
    )
  );
}

async function createAutoLogEntryForSlot(uid, slotPlan, existingSlot = null, options = {}) {
  const { template, dayId, slotKey } = slotPlan;
  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);
  const optimisticLoggedAt = buildAutoLoggedAt(dayId, template);
  const dayRef = getDayRef(uid, dayId);
  const slotRef = getAutoLogSlotRef(uid, slotKey);
  const effectiveEntryId =
    String(existingSlot?.entryId || slotKey).trim() || slotKey;
  const entryRef = doc(
    db,
    'users',
    uid,
    'daily_logs',
    dayId,
    'entries',
    effectiveEntryId
  );
  const createdEntry = sanitizeDayEntryForWrite(
    buildLoggedEntryFromTemplate(
      template,
      Number(template.defaultServings || 1),
      {
        id: entryRef.id,
        source: 'auto_log',
        autoLogSlotKey: slotKey,
        autoLoggedForDayKey: dayId,
        loggedAt: optimisticLoggedAt,
        createdAt: optimisticLoggedAt,
        updatedAt: optimisticLoggedAt,
      }
    )
  );

  let nextSummary = null;
  let created = false;

  await runResilientWrite({
    operationName: 'create_auto_log_entry_for_slot',
    dedupeKeyParts: [uid, slotKey],
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'create_auto_log_entry_for_slot',
      metricName: 'auto_log_slot_transaction_duration',
      dayId,
      slotKey,
      templateId: template?.id || null,
    },
    action: () =>
      runTransaction(db, async (transaction) => {
        const slotSnap = await transaction.get(slotRef);
        const resolvedSlot = slotSnap.exists()
          ? { id: slotSnap.id, ...slotSnap.data() }
          : existingSlot;

        if (resolvedSlot?.status === AUTO_LOG_SLOT_STATUS.DELETED) {
          return;
        }

        let currentSummary = null;

        if (resolvedSlot?.status === AUTO_LOG_SLOT_STATUS.LOGGED) {
          const persistedEntryId =
            String(resolvedSlot.entryId || entryRef.id).trim() || entryRef.id;
          const persistedEntryRef = doc(
            db,
            'users',
            uid,
            'daily_logs',
            dayId,
            'entries',
            persistedEntryId
          );
          const persistedEntrySnap = await transaction.get(persistedEntryRef);

          if (persistedEntrySnap.exists()) {
            const persistedEntry = normalizeDailyLogEntryForRead({
              id: persistedEntrySnap.id,
              ...persistedEntrySnap.data(),
            });

            if (
              doesAutoLogEntryMatchTemplate(
                persistedEntry,
                template,
                dayId,
                slotKey
              )
            ) {
              return;
            }
          }
        }

        const daySnap = await transaction.get(dayRef);
        currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(dayId);

        let nextTotals = mergeDayTotals(
          currentSummary?.totals,
          getEntryTotals(createdEntry),
          'add'
        );
        let nextEntryCount = Number(currentSummary?.entryCount || 0) + 1;

        if (resolvedSlot?.status === AUTO_LOG_SLOT_STATUS.LOGGED) {
          const previousEntryId =
            String(resolvedSlot.entryId || entryRef.id).trim() || entryRef.id;
          const previousEntryRef = doc(
            db,
            'users',
            uid,
            'daily_logs',
            dayId,
            'entries',
            previousEntryId
          );
          const previousEntrySnap = await transaction.get(previousEntryRef);

          if (previousEntrySnap.exists()) {
            const previousEntry = normalizeDailyLogEntryForRead({
              id: previousEntrySnap.id,
              ...previousEntrySnap.data(),
            });

            nextTotals = mergeDayTotals(
              nextTotals,
              getEntryTotals(previousEntry),
              'subtract'
            );
            nextEntryCount = Math.max(nextEntryCount - 1, 0);

            if (previousEntryRef.path !== entryRef.path) {
              transaction.delete(previousEntryRef);
            }
          }
        }

        const nextSummaryPayload = {
          ...buildSummaryWritePayload(
            dayId,
            nextTotals,
            nextEntryCount,
            resolveDailyContextSnapshot(contextSnapshot, currentSummary)
          ),
          updatedAt: serverTimestamp(),
          ...(daySnap.exists() ? {} : { createdAt: serverTimestamp() }),
        };

        transaction.set(entryRef, {
          ...buildDailyLogEntryPayload(createdEntry),
          loggedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        transaction.set(
          slotRef,
          {
            ...buildAutoLogSlotPayload({
              templateId: template.id,
              dayId,
              status: AUTO_LOG_SLOT_STATUS.LOGGED,
              entryId: entryRef.id,
            }),
            createdAt: slotSnap.exists()
              ? slotSnap.get('createdAt') || serverTimestamp()
              : serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        transaction.set(dayRef, nextSummaryPayload, { merge: true });

        nextSummary = buildDaySummary(dayId, nextTotals, nextEntryCount, {
          id: dayId,
          contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
        });
        created = true;
      }),
  });

  if (!created) {
    return null;
  }

  return {
    entry: buildLoggedEntryResult(
      entryRef.id,
      createdEntry,
      optimisticLoggedAt
    ),
    summary: nextSummary,
    dayId,
    slotKey,
  };
}

async function createAutoLogEntriesForDayBatch(uid, dayId, slotPlans = [], existingSlotsByKey = new Map(), options = {}) {
  const plansForWrite = [];

  for (const slotPlan of slotPlans) {
    const existingSlot = existingSlotsByKey.get(slotPlan.slotKey) || null;

    if (existingSlot?.status === AUTO_LOG_SLOT_STATUS.DELETED) {
      continue;
    }

    let staleEntryRef = null;
    let staleEntry = null;

    if (existingSlot?.status === AUTO_LOG_SLOT_STATUS.LOGGED) {
      const persistedEntryId =
        String(existingSlot.entryId || slotPlan.slotKey).trim() || slotPlan.slotKey;
      staleEntryRef = doc(
        db,
        'users',
        uid,
        'daily_logs',
        dayId,
        'entries',
        persistedEntryId
      );
      const staleEntrySnap = await getDoc(staleEntryRef);

      if (staleEntrySnap.exists()) {
        staleEntry = normalizeDailyLogEntryForRead({
          id: staleEntrySnap.id,
          ...staleEntrySnap.data(),
        });

        if (
          doesAutoLogEntryMatchTemplate(
            staleEntry,
            slotPlan.template,
            dayId,
            slotPlan.slotKey
          )
        ) {
          continue;
        }
      }
    }

    plansForWrite.push({
      ...slotPlan,
      existingSlot,
      staleEntryRef,
      staleEntry,
    });
  }

  if (!plansForWrite.length) {
    return { createdEntries: [], dayId };
  }

  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);
  const dayRef = getDayRef(uid, dayId);
  const daySnap = await getDoc(dayRef);
  const currentSummary = daySnap.exists()
    ? normalizeDailyLogSummaryForRead({
        id: daySnap.id,
        ...daySnap.data(),
      })
    : buildDaySummary(dayId);

  let nextTotals = normalizeDayTotals(currentSummary?.totals || {});
  let nextEntryCount = Number(currentSummary?.entryCount || 0);
  const batch = writeBatch(db);
  const createdEntries = [];

  for (const slotPlan of plansForWrite) {
    const { template, slotKey, staleEntryRef, staleEntry } = slotPlan;
    const entryRef = doc(db, 'users', uid, 'daily_logs', dayId, 'entries', slotKey);
    const slotRef = getAutoLogSlotRef(uid, slotKey);
    const optimisticLoggedAt = buildAutoLoggedAt(dayId, template);
    const createdEntry = sanitizeDayEntryForWrite(
      buildLoggedEntryFromTemplate(
        template,
        Number(template.defaultServings || 1),
        {
          id: entryRef.id,
          source: 'auto_log',
          autoLogSlotKey: slotKey,
          autoLoggedForDayKey: dayId,
          loggedAt: optimisticLoggedAt,
          createdAt: optimisticLoggedAt,
          updatedAt: optimisticLoggedAt,
        }
      )
    );

    if (staleEntry) {
      nextTotals = mergeDayTotals(nextTotals, getEntryTotals(staleEntry), 'subtract');
      nextEntryCount = Math.max(nextEntryCount - 1, 0);

      if (staleEntryRef && staleEntryRef.path !== entryRef.path) {
        batch.delete(staleEntryRef);
      }
    }

    batch.set(entryRef, buildAutoLogEntryWritePayload(createdEntry));
    batch.set(
      slotRef,
      {
        ...buildAutoLogSlotPayload({
          templateId: template.id,
          dayId,
          status: AUTO_LOG_SLOT_STATUS.LOGGED,
          entryId: entryRef.id,
        }),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    nextTotals = mergeDayTotals(nextTotals, getEntryTotals(createdEntry), 'add');
    nextEntryCount += 1;
    createdEntries.push(
      buildLoggedEntryResult(entryRef.id, createdEntry, optimisticLoggedAt)
    );
  }

  batch.set(
    dayRef,
    {
      ...buildSummaryWritePayload(
        dayId,
        nextTotals,
        nextEntryCount,
        resolveDailyContextSnapshot(contextSnapshot, currentSummary)
      ),
      updatedAt: serverTimestamp(),
      ...(daySnap.exists() ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true }
  );

  await batch.commit();

  const nextSummary = buildDaySummary(dayId, nextTotals, nextEntryCount, {
    id: dayId,
    contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
  });

  return {
    dayId,
    createdEntries: createdEntries.map((entry) => ({
      dayId,
      entry,
      summary: nextSummary,
    })),
  };
}

export async function reconcileAutoLogEntries(uid, templates, options = {}) {
  const timer = createPerformanceTimer({
    area: 'daily_log_repo',
    action: 'reconcile_auto_log_entries',
    metricName: 'auto_log_reconciliation_duration',
  });
  const safeUid = String(uid || '').trim();

  if (!safeUid) {
    trackPerformanceEvent(
      timer.buildPayload({
        outcome: 'skipped',
        processedDayCount: 0,
        plannedSlotCount: 0,
        createdEntryCount: 0,
        existingSlotCount: 0,
      })
    );

    return {
      createdEntries: [],
      checkpointDayKey: '',
      processedDayKeys: [],
      unresolvedDayKeys: [],
    };
  }

  const autoLogState = normalizeAutoLogState(options.autoLog);
  const todayKey =
    String(options.todayKey || getTodayKey()).trim() || getTodayKey();
  const processedDayKeys = Array.isArray(options.dayKeys)
    ? Array.from(new Set(options.dayKeys.filter(Boolean)))
    : [];

  if (!processedDayKeys.length) {
    trackPerformanceEvent(
      timer.buildPayload({
        outcome: 'skipped',
        checkpointDayKey: todayKey,
        processedDayCount: 0,
        plannedSlotCount: 0,
        createdEntryCount: 0,
        existingSlotCount: 0,
      })
    );

    return {
      createdEntries: [],
      checkpointDayKey: todayKey,
      processedDayKeys: [],
      unresolvedDayKeys: [],
    };
  }

  const plannedSlots = buildAutoLogPlan(templates, processedDayKeys);

  if (!plannedSlots.length) {
    trackPerformanceEvent(
      timer.buildPayload({
        outcome: 'skipped',
        checkpointDayKey: todayKey,
        processedDayCount: processedDayKeys.length,
        plannedSlotCount: 0,
        createdEntryCount: 0,
        existingSlotCount: 0,
      })
    );

    return {
      createdEntries: [],
      checkpointDayKey: todayKey,
      processedDayKeys,
      unresolvedDayKeys: [],
    };
  }

  const sortedDayKeys = [...processedDayKeys].sort((left, right) => left.localeCompare(right));
  const existingSlots = await listAutoLogSlotsForDayRange(
    safeUid,
    sortedDayKeys[0],
    sortedDayKeys[sortedDayKeys.length - 1]
  );
  const existingSlotsByKey = new Map(
    existingSlots
      .map((slot) => [String(slot.id || '').trim(), slot])
      .filter(([slotKey]) => Boolean(slotKey))
  );
  const plannedSlotsByDay = plannedSlots.reduce((acc, plan) => {
    const dayId = String(plan.dayId || '').trim();
    if (!dayId) return acc;
    acc[dayId] = acc[dayId] || [];
    acc[dayId].push(plan);
    return acc;
  }, {});

  const createdResults = [];
  const unresolvedDayKeys = [];

  for (const dayKey of processedDayKeys) {
    const dayPlans = plannedSlotsByDay[dayKey] || [];
    if (!dayPlans.length) {
      continue;
    }

    try {
      const dayResult = await createAutoLogEntriesForDayBatch(
        safeUid,
        dayKey,
        dayPlans,
        existingSlotsByKey
      );
      createdResults.push(...(dayResult.createdEntries || []));
    } catch (error) {
      unresolvedDayKeys.push(dayKey);
    }
  }

  trackPerformanceEvent(
    timer.buildPayload({
      outcome: unresolvedDayKeys.length ? 'partial_success' : 'success',
      checkpointDayKey: todayKey,
      processedDayCount: processedDayKeys.length,
      plannedSlotCount: plannedSlots.length,
      existingSlotCount: existingSlots.length,
      createdEntryCount: createdResults.length,
      templateCount: Array.isArray(templates) ? templates.length : 0,
      firstProcessedDayKey: processedDayKeys[0] || '',
      lastProcessedDayKey: processedDayKeys[processedDayKeys.length - 1] || '',
    })
  );

  return {
    createdEntries: createdResults,
    checkpointDayKey: todayKey,
    processedDayKeys,
    unresolvedDayKeys,
    lastAutoLogCheckDayKey: autoLogState.lastAutoLogCheckDayKey,
  };
}

export async function deleteDayEntry(uid, entry, dayId = getTodayKey()) {
  const safeDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
  const normalizedEntry = normalizeDayEntry(entry);

  if (!normalizedEntry?.id) {
    throw new Error('Daily log entry id is required for deletion.');
  }

  const entryRef = doc(
    db,
    'users',
    uid,
    'daily_logs',
    safeDayId,
    'entries',
    normalizedEntry.id
  );
  const dayRef = getDayRef(uid, safeDayId);
  const slotRef = normalizedEntry.autoLogSlotKey
    ? getAutoLogSlotRef(uid, normalizedEntry.autoLogSlotKey)
    : null;
  let nextSummary = null;

  await runResilientWrite({
    operationName: 'delete_day_entry',
    dedupeKeyParts: [uid, safeDayId, normalizedEntry.id],
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'delete_day_entry',
      metricName: 'daily_log_transaction_duration',
      dayId: safeDayId,
      entryId: normalizedEntry.id,
      source: normalizedEntry.source || 'manual',
    },
    action: () =>
      runTransaction(db, async (transaction) => {
        const entrySnap = await transaction.get(entryRef);
        const daySnap = await transaction.get(dayRef);

        if (!entrySnap.exists()) {
          throw new Error('This daily log entry no longer exists.');
        }

        const persistedEntry = normalizeDailyLogEntryForRead({
          id: entrySnap.id,
          ...entrySnap.data(),
        });
        const currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(safeDayId);

        const nextEntryCount = Math.max(
          Number(currentSummary?.entryCount || 0) - 1,
          0
        );
        const nextTotals = mergeDayTotals(
          currentSummary?.totals,
          getEntryTotals(persistedEntry),
          'subtract'
        );

        transaction.delete(entryRef);

        if (slotRef && persistedEntry?.source === 'auto_log') {
          transaction.set(
            slotRef,
            {
              ...buildAutoLogSlotPayload({
                templateId: persistedEntry.templateId || '',
                dayId: persistedEntry.autoLoggedForDayKey || safeDayId,
                status: AUTO_LOG_SLOT_STATUS.DELETED,
                entryId: persistedEntry.id,
              }),
              updatedAt: serverTimestamp(),
              deletedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }

        transaction.set(
          dayRef,
          {
            ...buildSummaryWritePayload(
              safeDayId,
              nextEntryCount === 0 ? normalizeDayTotals() : nextTotals,
              nextEntryCount,
              currentSummary?.contextSnapshot || null
            ),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        nextSummary = buildDaySummary(
          safeDayId,
          nextEntryCount === 0 ? normalizeDayTotals() : nextTotals,
          nextEntryCount,
          {
            id: safeDayId,
            contextSnapshot: currentSummary?.contextSnapshot || null,
          }
        );
      }),
  });

  return {
    entryId: normalizedEntry.id,
    summary: nextSummary,
  };
}

// FILE: /src/lib/firebase/dailyLogRepo.js
