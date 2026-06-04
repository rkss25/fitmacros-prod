import {
  doc,
  runTransaction,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';

import {
  buildDaySummary,
  buildLoggedEntryFromTemplate,
  getEntryTotals,
  mergeDayTotals,
  normalizeDailyContextSnapshot,
  normalizeDayEntry,
  sanitizeDayEntryForWrite,
} from '../../../domain/dailyLogs';
import { runResilientWrite } from '../../network/resilientFirestore';
import { getTodayKey } from '../../utils/date';
import {
  buildDailyLogEntryPayload,
  buildSchemaMetadata,
  CLIENT_MUTATION_SCOPES,
} from '../securityContract';
import {
  normalizeDailyLogSummaryForRead,
} from '../schemaCompatibility';
import { db } from '../client';
import { recoverAuthenticatedFirebaseSession } from '../sessionWarmupRepo';
import { buildAutoLogEntryWritePayload } from './dailyLogAutoLog';
import {
  buildLoggedEntryResult,
  buildNextSummaryPayload,
  buildSummaryIncrementPatch,
  getDayRef,
  getEntriesCollectionRef,
  resolveDailyContextSnapshot,
} from './dailyLogShared';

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
      uid,
    },
    recover: () => recoverAuthenticatedFirebaseSession(uid),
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
        const existingEntrySnap = await transaction.get(entryRef);
        const currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(safeDayId);

        if (existingEntrySnap.exists()) {
          nextSummary = currentSummary;
          return;
        }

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
      uid,
    },
    recover: () => recoverAuthenticatedFirebaseSession(uid),
    action: () =>
      runTransaction(db, async (transaction) => {
        const daySnap = await transaction.get(dayRef);
        const existingEntrySnap = await transaction.get(entryRef);
        const currentSummary = daySnap.exists()
          ? normalizeDailyLogSummaryForRead({
              id: daySnap.id,
              ...daySnap.data(),
            })
          : buildDaySummary(safeDayId);

        if (existingEntrySnap.exists()) {
          nextSummary = currentSummary;
          return;
        }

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
