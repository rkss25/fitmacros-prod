import {
  collection,
  doc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

import { sanitizeWeightLogForWrite } from '../../domain/weightLogs';
import { getTodayKey } from '../utils/date';
import {
  assertNoProtectedUserFields,
  buildWeightLogDocumentPayload,
} from './securityContract';
import { normalizeWeightLogDocumentForRead } from './schemaCompatibility';

export async function saveWeightLog(uid: string, logInput: Record<string, unknown> = {}) {
  assertNoProtectedUserFields(logInput, 'Weight log save');
  const safeLog = sanitizeWeightLogForWrite({ ...logInput, dayId: logInput.dayId || getTodayKey() });
  const payload = buildWeightLogDocumentPayload(safeLog);
  const now = new Date();
  await setDoc(doc(getFirestore(), 'users', uid, 'weight_logs', safeLog.dayId), {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
  return normalizeWeightLogDocumentForRead({ id: safeLog.dayId, ...payload, createdAt: now, updatedAt: now });
}

export async function listWeightLogs(uid: string, options: Record<string, unknown> = {}) {
  if (!uid) return [];
  const maxResults = Math.max(Math.min(Number(options?.limit || 90), 366), 1);
  const ref = collection(getFirestore(), 'users', uid, 'weight_logs');
  const snap = await getDocs(query(ref, orderBy('dayId', 'desc'), limit(maxResults)));
  return snap.docs
    .map((d) => normalizeWeightLogDocumentForRead({ id: d.id, ...d.data() }))
    .filter(Boolean);
}
