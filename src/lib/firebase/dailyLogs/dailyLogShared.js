import { collection, doc, increment, serverTimestamp } from 'firebase/firestore/lite';

import {
  buildDaySummary,
  getEntryTotals,
  mergeDayTotals,
  normalizeDailyContextSnapshot,
  normalizeDayEntry,
  sanitizeDayEntryForWrite,
} from '../../../domain/dailyLogs';
import { buildAutoLogTimestampForDay } from '../../../domain/templates';
import {
  CLIENT_MUTATION_SCOPES,
  buildDailyLogSummaryPayload,
  buildSchemaMetadata,
} from '../securityContract';
import { normalizeDailyLogEntryForRead } from '../schemaCompatibility';
import { db } from '../client';

export const HISTORY_PAGE_SIZE_DEFAULT = 30;
export const HISTORY_PAGE_SIZE_MAX = 120;

export function normalizeHistoryPageSize(pageSize) {
  const parsedValue = Number(pageSize);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return HISTORY_PAGE_SIZE_DEFAULT;
  }

  return Math.min(Math.round(parsedValue), HISTORY_PAGE_SIZE_MAX);
}

export function getDayRef(uid, dayId) {
  return doc(db, 'users', uid, 'daily_logs', dayId);
}

export function getEntriesCollectionRef(uid, dayId) {
  return collection(db, 'users', uid, 'daily_logs', dayId, 'entries');
}

export function getAutoLogSlotsCollectionRef(uid) {
  return collection(db, 'users', uid, 'auto_log_slots');
}

export function getAutoLogSlotRef(uid, slotKey) {
  return doc(db, 'users', uid, 'auto_log_slots', slotKey);
}

export function buildAutoLoggedAt(dayId, template = {}) {
  return buildAutoLogTimestampForDay(dayId, template);
}

export function resolveDailyContextSnapshot(contextSnapshot = null, currentSummary = null) {
  return normalizeDailyContextSnapshot(contextSnapshot)
    || normalizeDailyContextSnapshot(currentSummary?.contextSnapshot || null);
}

export function buildSummaryWritePayload(dayId, totals, entryCount, contextSnapshot = null) {
  return buildDailyLogSummaryPayload(
    dayId,
    totals,
    entryCount,
    normalizeDailyContextSnapshot(contextSnapshot)
  );
}

function isFirestoreTimestamp(value) {
  return Boolean(value && typeof value === 'object' && typeof value.toDate === 'function');
}

export function getMutableCreatedAtForWrite(snapshot) {
  if (!snapshot?.exists?.()) {
    return serverTimestamp();
  }

  const existingCreatedAt = snapshot.data?.()?.createdAt;
  return isFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

export function buildLoggedEntryResult(entryRefId, createdEntry, optimisticLoggedAt) {
  return normalizeDailyLogEntryForRead({
    id: entryRefId,
    ...createdEntry,
    loggedAt: optimisticLoggedAt,
    createdAt: optimisticLoggedAt,
    updatedAt: optimisticLoggedAt,
  });
}

export function buildNextSummaryPayload(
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

  if (!dayRef.exists() || !isFirestoreTimestamp(dayRef.data?.()?.createdAt)) {
    nextSummaryPayload.createdAt = serverTimestamp();
  }

  return { nextTotals, nextEntryCount, nextSummaryPayload };
}

export function buildSummaryIncrementPatch(safeDayId, createdEntry, contextSnapshot = null) {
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
