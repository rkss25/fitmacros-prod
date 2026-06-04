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
import { runResilientRead } from '../network/resilientReads';
import { runResilientWrite } from '../network/resilientFirestore';
import { criticalReadPolicies } from '../network/readPolicy';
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

  await runResilientWrite({
    operationName: 'save_weight_log',
    dedupeKeyParts: [uid, safeLog.dayId, safeLog.weightKg],
    action: () =>
      setDoc(
        ref,
        {
          ...buildWeightLogDocumentPayload(safeLog),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
  });

  return normalizeWeightLogDocumentForRead({
    id: safeLog.dayId,
    ...buildWeightLogDocumentPayload(safeLog),
    createdAt: now,
    updatedAt: now,
  });
}

export async function listWeightLogs(uid, options = {}) {
  const maxResults = Math.max(Math.min(Number(options?.limit || 90), 366), 1);

  return runResilientRead({
    operationName: 'list_weight_logs',
    dedupeKeyParts: [uid, maxResults],
    fallbackMessage: 'Unable to load your weight history right now.',
    ...criticalReadPolicies.listDailySummaries,
    action: async () => {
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
}
