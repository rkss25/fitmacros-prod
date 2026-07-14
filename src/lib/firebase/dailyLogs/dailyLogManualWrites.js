import {
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore/lite';

import {
  buildDaySummary,
  buildLoggedEntryFromTemplate,
  normalizeDailyContextSnapshot,
  normalizeDayEntry,
  sanitizeDayEntryForWrite,
} from '../../../domain/dailyLogs';
import {
  FIREBASE_WRITE_RESULT_STATUS,
} from '../operationResult';
import { writeWithFirebaseSession } from '../operationRunner';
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
  buildNextSummaryPayload,
  getDayRef,
  getEntriesCollectionRef,
  resolveDailyContextSnapshot,
} from './dailyLogShared';

const MANUAL_LOG_ENTRY_ID_PREFIX = 'fm_log_';

function normalizeText(value) {
  return String(value || '').trim();
}

function normalizeClientActionId(value) {
  return normalizeText(value).replace(/[^a-zA-Z0-9:_-]+/g, '_').slice(0, 160);
}

function hashString(value) {
  const input = String(value || '');
  let hash = 0x811c9dc5;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  return hash.toString(36);
}

function buildManualLogIdempotencyKey({ uid, dayId, source, clientActionId }) {
  const safeClientActionId = normalizeClientActionId(clientActionId);

  if (!safeClientActionId) {
    return '';
  }

  return [
    'daily-log-manual-write',
    normalizeText(uid),
    normalizeText(dayId),
    normalizeText(source || 'manual'),
    safeClientActionId,
  ].join('::');
}

function buildManualLogEntryId(idempotencyKey) {
  const safeKey = normalizeText(idempotencyKey);

  if (!safeKey) {
    return '';
  }

  return `${MANUAL_LOG_ENTRY_ID_PREFIX}${hashString(safeKey)}`;
}

function getManualLogEntryRef(uid, dayId, idempotencyKey) {
  const entriesCollectionRef = getEntriesCollectionRef(uid, dayId);
  const stableEntryId = buildManualLogEntryId(idempotencyKey);

  return stableEntryId
    ? doc(entriesCollectionRef, stableEntryId)
    : doc(entriesCollectionRef);
}

function buildStoredEntryResult(entrySnap, fallbackEntry, optimisticLoggedAt, overrides = {}) {
  const storedEntry = entrySnap?.exists?.()
    ? normalizeDailyLogEntryForRead({
        id: entrySnap.id,
        ...entrySnap.data?.(),
        ...overrides,
      })
    : null;

  return storedEntry || buildLoggedEntryResult(
    fallbackEntry.id,
    {
      ...fallbackEntry,
      ...overrides,
    },
    optimisticLoggedAt
  );
}

function getFoodImageStoragePath(entry = null) {
  return String(entry?.foodImage?.storagePath || '').trim();
}

function shouldHealExistingEntryFoodImage(existingEntry = null, nextEntry = null) {
  const nextPath = getFoodImageStoragePath(nextEntry);
  if (!nextPath) {
    return false;
  }

  return getFoodImageStoragePath(existingEntry) !== nextPath;
}

function buildFoodImageHealPatch(nextEntry = {}) {
  const patch = {
    foodImage: nextEntry.foodImage || null,
    foodIconId: nextEntry.foodImage ? '' : nextEntry.foodIconId || '',
    updatedAt: serverTimestamp(),
  };

  if (nextEntry.templateSnapshot) {
    patch.templateSnapshot = nextEntry.templateSnapshot;
  }

  return patch;
}

function buildManualWriteFailure(result, fallbackMessage) {
  const reasonCode = normalizeText(result?.reasonCode || result?.status || 'write_failed')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const error = new Error(fallbackMessage || 'Unable to log this food right now.');

  error.code = reasonCode || 'write_failed';
  error.reasonCode = reasonCode || 'write_failed';
  return error;
}

function isSuccessfulWriteResult(result) {
  return result?.status === FIREBASE_WRITE_RESULT_STATUS.success
    || result?.status === FIREBASE_WRITE_RESULT_STATUS.alreadyApplied;
}

function buildEntryWritePayload(entry) {
  return {
    ...buildDailyLogEntryPayload(entry),
    loggedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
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
  const source = options?.source || 'manual';
  const idempotencyKey = buildManualLogIdempotencyKey({
    uid,
    dayId: safeDayId,
    source,
    clientActionId: options?.clientActionId || options?.idempotencyKey,
  });
  const dayRef = getDayRef(uid, safeDayId);
  const entryRef = getManualLogEntryRef(uid, safeDayId, idempotencyKey);
  const createdEntry = sanitizeDayEntryForWrite(
    buildLoggedEntryFromTemplate(template, servings, {
      id: entryRef.id,
      source,
      loggedAt: optimisticLoggedAt,
      createdAt: optimisticLoggedAt,
      updatedAt: optimisticLoggedAt,
    })
  );
  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);

  const writeResult = await writeWithFirebaseSession({
    uid,
    operationName: 'dailyLog.manual.templateLog',
    priority: 'user-action',
    userAction: true,
    idempotencyKey,
    requireIdempotencyForRetry: true,
    dedupeKeyParts: [
      safeDayId,
      template?.id || template?.name || 'meal',
      servings,
      source,
    ],
    isAlreadyApplied: (result) => Boolean(result?.alreadyApplied),
    run: () =>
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
          const existingEntry = normalizeDailyLogEntryForRead({
            id: existingEntrySnap.id,
            ...existingEntrySnap.data(),
          });
          const shouldHealImage = shouldHealExistingEntryFoodImage(existingEntry, createdEntry);

          if (shouldHealImage) {
            transaction.update(entryRef, buildFoodImageHealPatch(createdEntry));
          }

          return {
            alreadyApplied: true,
            entry: buildStoredEntryResult(
              existingEntrySnap,
              createdEntry,
              optimisticLoggedAt,
              shouldHealImage
                ? {
                    foodImage: createdEntry.foodImage,
                    foodIconId: '',
                    templateSnapshot: createdEntry.templateSnapshot || existingEntry?.templateSnapshot || null,
                    updatedAt: optimisticLoggedAt,
                  }
                : {}
            ),
            summary: currentSummary,
          };
        }

        const { nextTotals, nextEntryCount, nextSummaryPayload } =
          buildNextSummaryPayload(
            daySnap,
            safeDayId,
            currentSummary,
            createdEntry,
            contextSnapshot
          );

        transaction.set(entryRef, buildEntryWritePayload(createdEntry));
        transaction.set(dayRef, nextSummaryPayload, { merge: true });

        return {
          entry: buildLoggedEntryResult(
            entryRef.id,
            createdEntry,
            optimisticLoggedAt
          ),
          summary: buildDaySummary(safeDayId, nextTotals, nextEntryCount, {
            id: safeDayId,
            contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
          }),
        };
      }),
  });

  if (isSuccessfulWriteResult(writeResult)) {
    return writeResult.data;
  }

  throw buildManualWriteFailure(writeResult, 'Unable to log template entry.');
}

export async function logCustomDayEntry(
  uid,
  entryInput,
  dayId = getTodayKey(),
  options = {}
) {
  const safeDayId = String(dayId || getTodayKey()).trim() || getTodayKey();
  const optimisticLoggedAt = new Date();
  const source = entryInput?.source || options?.source || 'manual';
  const idempotencyKey = buildManualLogIdempotencyKey({
    uid,
    dayId: safeDayId,
    source,
    clientActionId: options?.clientActionId || options?.idempotencyKey,
  });
  const dayRef = getDayRef(uid, safeDayId);
  const entryRef = getManualLogEntryRef(uid, safeDayId, idempotencyKey);
  const contextSnapshot = normalizeDailyContextSnapshot(options?.contextSnapshot || null);
  const createdEntry = sanitizeDayEntryForWrite({
    ...normalizeDayEntry(entryInput),
    id: entryRef.id,
    templateId: null,
    source,
    loggedAt: optimisticLoggedAt,
    createdAt: optimisticLoggedAt,
    updatedAt: optimisticLoggedAt,
  });

  const writeResult = await writeWithFirebaseSession({
    uid,
    operationName: 'dailyLog.manual.customLog',
    priority: 'user-action',
    userAction: true,
    idempotencyKey,
    requireIdempotencyForRetry: true,
    dedupeKeyParts: [
      safeDayId,
      createdEntry.templateName || 'meal',
      source,
    ],
    isAlreadyApplied: (result) => Boolean(result?.alreadyApplied),
    run: () =>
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
          const existingEntry = normalizeDailyLogEntryForRead({
            id: existingEntrySnap.id,
            ...existingEntrySnap.data(),
          });
          const shouldHealImage = shouldHealExistingEntryFoodImage(existingEntry, createdEntry);

          if (shouldHealImage) {
            transaction.update(entryRef, buildFoodImageHealPatch(createdEntry));
          }

          return {
            alreadyApplied: true,
            entry: buildStoredEntryResult(
              existingEntrySnap,
              createdEntry,
              optimisticLoggedAt,
              shouldHealImage
                ? {
                    foodImage: createdEntry.foodImage,
                    foodIconId: '',
                    templateSnapshot: createdEntry.templateSnapshot || existingEntry?.templateSnapshot || null,
                    updatedAt: optimisticLoggedAt,
                  }
                : {}
            ),
            summary: currentSummary,
          };
        }

        const { nextTotals, nextEntryCount, nextSummaryPayload } =
          buildNextSummaryPayload(
            daySnap,
            safeDayId,
            currentSummary,
            createdEntry,
            contextSnapshot
          );

        transaction.set(entryRef, buildEntryWritePayload(createdEntry));
        transaction.set(dayRef, nextSummaryPayload, { merge: true });

        return {
          entry: buildLoggedEntryResult(
            entryRef.id,
            createdEntry,
            optimisticLoggedAt
          ),
          summary: buildDaySummary(safeDayId, nextTotals, nextEntryCount, {
            id: safeDayId,
            contextSnapshot: resolveDailyContextSnapshot(contextSnapshot, currentSummary),
          }),
        };
      }),
  });

  if (isSuccessfulWriteResult(writeResult)) {
    return writeResult.data;
  }

  throw buildManualWriteFailure(writeResult, 'Unable to log this food entry.');
}
