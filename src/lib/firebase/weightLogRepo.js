import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore/lite';

import {
  sanitizeWeightLogForWrite,
} from '../../domain/weightLogs';
import { getTodayKey } from '../utils/date';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from './operationResultHelpers';
import {
  assertNoProtectedUserFields,
  buildWeightLogDocumentPayload,
} from './securityContract';
import { normalizeWeightLogDocumentForRead } from './schemaCompatibility';
import { db } from './client';

function getWeightLogRef(uid, dayId) {
  return doc(db, 'users', uid, 'weight_logs', dayId);
}

export async function saveWeightLog(uid, logInput = {}) {
  assertNoProtectedUserFields(logInput, 'Weight log save');

  const safeLog = sanitizeWeightLogForWrite({
    ...logInput,
    dayId: logInput.dayId || getTodayKey(),
  });
  const ref = getWeightLogRef(uid, safeLog.dayId);
  const now = new Date();

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'save_weight_log',
    uid,
    dedupeKeyParts: [uid, safeLog.dayId, safeLog.weightKg],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `weight:${uid}:${safeLog.dayId}`,
    run: () =>
      setDoc(
        ref,
        {
          ...buildWeightLogDocumentPayload(safeLog),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
  }), 'Unable to save your weight log right now.');

  return normalizeWeightLogDocumentForRead({
    id: safeLog.dayId,
    ...buildWeightLogDocumentPayload(safeLog),
    createdAt: now,
    updatedAt: now,
  });
}

export async function listWeightLogs(uid, options = {}) {
  const maxResults = Math.max(Math.min(Number(options?.limit || 90), 366), 1);

  const result = await readWithFirebaseSession({
    operationName: 'list_weight_logs',
    uid,
    dedupeKeyParts: [uid, maxResults],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: [],
    maxRetries: 2,
    run: async () => {
      const ref = collection(db, 'users', uid, 'weight_logs');
      const q = query(ref, orderBy('dayId', 'desc'), limit(maxResults));
      const snap = await getDocs(q);

      return snap.docs
        .map((d) =>
          normalizeWeightLogDocumentForRead({
            id: d.id,
            ...d.data(),
          })
        )
        .filter(Boolean);
    },
  });

  return unwrapFirebaseReadResult(result, []);
}
