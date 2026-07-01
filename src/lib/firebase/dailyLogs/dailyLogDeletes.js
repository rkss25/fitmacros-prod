import {
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore/lite';

import {
  AUTO_LOG_SLOT_STATUS,
} from '../../../domain/autoLog';
import {
  buildDaySummary,
  getEntryTotals,
  mergeDayTotals,
  normalizeDayEntry,
  normalizeDayTotals,
} from '../../../domain/dailyLogs';
import { writeWithFirebaseSession } from '../operationRunner';
import { FIREBASE_WRITE_PRIORITY } from '../writePolicy';
import { assertFirebaseWriteSucceeded } from '../operationResultHelpers';
import { getTodayKey } from '../../utils/date';
import {
  buildAutoLogSlotPayload,
} from '../securityContract';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from '../schemaCompatibility';
import { db } from '../client';
import {
  buildLoggedEntryResult,
  buildSummaryWritePayload,
  getAutoLogSlotRef,
  getMutableCreatedAtForWrite,
  getDayRef,
} from './dailyLogShared';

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

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'delete_day_entry',
    uid,
    dedupeKeyParts: [uid, safeDayId, normalizedEntry.id],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `delete_day_entry:${uid}:${safeDayId}:${normalizedEntry.id}`,
    observabilityContext: {
      area: 'daily_log_repo',
      action: 'delete_day_entry',
      metricName: 'daily_log_transaction_duration',
      dayId: safeDayId,
      entryId: normalizedEntry.id,
      source: normalizedEntry.source || 'manual',
    },
    run: () =>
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
            createdAt: getMutableCreatedAtForWrite(daySnap),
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
  }), 'Unable to delete this logged item right now.');

  return {
    entryId: normalizedEntry.id,
    summary: nextSummary,
  };
}
