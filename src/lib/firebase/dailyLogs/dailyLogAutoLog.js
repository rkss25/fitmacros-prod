import {
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore/lite';

import {
  AUTO_LOG_SLOT_STATUS,
  buildAutoLogPlan,
  normalizeAutoLogState,
} from '../../../domain/autoLog';
import {
  areTemplateSnapshotsEqual,
  buildDaySummary,
  buildLoggedEntryFromTemplate,
  getEntryTotals,
  mergeDayTotals,
  normalizeDailyContextSnapshot,
  normalizeDayEntry,
  normalizeDayTotals,
  sanitizeDayEntryForWrite,
} from '../../../domain/dailyLogs';
import { readWithFirebaseSession, writeWithFirebaseSession } from '../operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from '../readPolicy';
import { FIREBASE_WRITE_PRIORITY } from '../writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from '../operationResultHelpers';
import {
  createPerformanceTimer,
  trackPerformanceEvent,
} from '../../observability/performanceMetrics';
import { getTodayKey } from '../../utils/date';
import {
  buildAutoLogSlotPayload,
  buildDailyLogEntryPayload,
} from '../securityContract';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from '../schemaCompatibility';
import { db } from '../client';
import {
  buildAutoLoggedAt,
  buildLoggedEntryResult,
  buildSummaryWritePayload,
  getAutoLogSlotRef,
  getAutoLogSlotsCollectionRef,
  getDayRef,
  getEntriesCollectionRef,
  getMutableCreatedAtForWrite,
  resolveDailyContextSnapshot,
} from './dailyLogShared';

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

export async function listAutoLogSlotsForDayRange(uid, startDayId, endDayId) {
  if (!uid || !startDayId || !endDayId) {
    return [];
  }

  const result = await readWithFirebaseSession({
    operationName: 'list_auto_log_slots_for_day_range',
    uid,
    dedupeKeyParts: [uid, startDayId, endDayId],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: [],
    maxRetries: 2,
    run: async () => {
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

  return unwrapFirebaseReadResult(result, []);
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

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'create_auto_log_entry_for_slot',
    uid,
    dedupeKeyParts: [uid, slotKey],
    priority: FIREBASE_WRITE_PRIORITY.maintenance,
    idempotencyKey: `auto_log_slot:${uid}:${slotKey}`,
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'create_auto_log_entry_for_slot',
      metricName: 'auto_log_slot_transaction_duration',
      dayId,
      slotKey,
      templateId: template?.id || null,
    },
    run: () =>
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
          createdAt: getMutableCreatedAtForWrite(daySnap),
          updatedAt: serverTimestamp(),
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
  }), 'Unable to reconcile recurring log right now.');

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
      createdAt: getMutableCreatedAtForWrite(daySnap),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'create_auto_log_entries_for_day_batch',
    uid,
    dedupeKeyParts: [uid, dayId, plansForWrite.map((plan) => plan.slotKey)],
    priority: FIREBASE_WRITE_PRIORITY.maintenance,
    idempotencyKey: `auto_log_day:${uid}:${dayId}`,
    maxRetries: 2,
    run: () => batch.commit(),
  }), 'Unable to reconcile recurring logs right now.');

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
