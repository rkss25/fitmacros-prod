import {
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore/lite';

import {
  DAILY_ADJUSTMENT_ENTRY_ID,
  buildAdjustmentEntry,
  buildDaySummary,
  computeAdjustmentDeltaTotals,
  getEntryTotals,
  isZeroDayTotals,
  mergeDayTotals,
  normalizeDailyContextSnapshot,
  normalizeDayTotals,
  sanitizeDayEntryForWrite,
} from '../../../domain/dailyLogs';
import { writeWithFirebaseSession } from '../operationRunner';
import { FIREBASE_WRITE_PRIORITY } from '../writePolicy';
import { assertFirebaseWriteSucceeded } from '../operationResultHelpers';
import { getTodayKey } from '../../utils/date';
import {
  buildDailyLogEntryPayload,
} from '../securityContract';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from '../schemaCompatibility';
import { db } from '../client';
import {
  buildLoggedEntryResult,
  buildSummaryWritePayload,
  getDayRef,
  getMutableCreatedAtForWrite,
  getEntriesCollectionRef,
  resolveDailyContextSnapshot,
} from './dailyLogShared';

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

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'upsert_day_adjustment',
    uid,
    dedupeKeyParts: [
      uid,
      safeDayId,
      normalizedTargetTotals.kcal,
      normalizedTargetTotals.proteinG,
      normalizedTargetTotals.carbsG,
      normalizedTargetTotals.fatG,
    ],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `upsert_day_adjustment:${uid}:${safeDayId}`,
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'upsert_day_adjustment',
      metricName: 'daily_log_transaction_duration',
      dayId: safeDayId,
      source: 'adjustment',
    },
    run: () =>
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

          transaction.set(
            dayRef,
            {
              ...buildSummaryWritePayload(
                safeDayId,
                baseEntryCount === 0 ? normalizeDayTotals() : baseTotals,
                baseEntryCount,
                resolveDailyContextSnapshot(contextSnapshot, currentSummary)
              ),
              createdAt: getMutableCreatedAtForWrite(daySnap),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );

          if (baseEntryCount === 0) {
            nextSummary = buildDaySummary(safeDayId, normalizeDayTotals(), 0, {
              id: safeDayId,
              contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
            });
            persistedResultEntry = null;
            return;
          }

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
            createdAt: getMutableCreatedAtForWrite(daySnap),
            updatedAt: serverTimestamp(),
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
  }), 'Unable to update the day adjustment right now.');

  return {
    entry: persistedResultEntry,
    removedEntryId,
    summary: nextSummary,
  };
}
