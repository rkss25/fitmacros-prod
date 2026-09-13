import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from '@react-native-firebase/firestore';

import { sanitizeTargetForWrite } from '../../domain/targets';
import { getTodayKey } from '../utils/date';
import {
  assertNoProtectedUserFields,
  buildActiveTargetPatch,
  buildCanonicalUserDocument,
  buildTargetDocumentPayload,
  CLIENT_MUTATION_SCOPES,
} from './securityContract';
import {
  normalizeActiveTargetProjectionForRead,
  normalizeHistoricalTargetForRead,
} from './schemaCompatibility';

function isValidFirestoreTimestamp(value: unknown) {
  return Boolean(value && typeof value === 'object' && typeof (value as { toDate?: unknown }).toDate === 'function');
}

function getExistingCreatedAt(snapshot: { exists(): boolean; data(): Record<string, unknown> | undefined }) {
  if (!snapshot.exists()) return serverTimestamp();
  const existingCreatedAt = snapshot.data()?.createdAt;
  return isValidFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

function isPermissionDeniedError(error: unknown) {
  const code = String((error as { code?: string } | null)?.code || '').toLowerCase();
  const message = String((error as Error | null)?.message || '').toLowerCase();
  return code.includes('permission-denied') || message.includes('missing or insufficient permissions');
}

async function getLatestHistoricalTarget(uid: string) {
  const ref = collection(getFirestore(), 'users', uid, 'targets');
  const snap = await getDocs(query(ref, orderBy('createdAt', 'desc'), limit(1)));
  if (snap.empty) return null;
  const latest = snap.docs[0];
  return normalizeHistoricalTargetForRead({ targetId: latest.id, ...latest.data() });
}

export async function getActiveTarget(uid: string) {
  if (!uid) return null;
  const userSnap = await getDoc(doc(getFirestore(), 'users', uid));
  if (!userSnap.exists()) return null;
  const projected = normalizeActiveTargetProjectionForRead(userSnap.data()?.activeTarget || null);
  if (projected && typeof projected.targetId === 'string' && projected.targetId.trim()) return projected;
  return getLatestHistoricalTarget(uid);
}

export async function saveMacroTarget(uid: string, targetInput: Record<string, unknown>) {
  assertNoProtectedUserFields(targetInput, 'Macro target save');
  if (!uid) throw new Error('Macro target save requires a signed-in user.');
  const db = getFirestore();
  const effectiveFromDayKey = String(targetInput?.effectiveFromDayKey || getTodayKey()).trim() || getTodayKey();
  const safeTarget = {
    ...sanitizeTargetForWrite({ ...targetInput, effectiveFromDayKey }),
    effectiveFromDayKey,
  };
  const targetDoc = {
    ...buildTargetDocumentPayload(safeTarget),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const targetsRef = collection(db, 'users', uid, 'targets');
  const newTargetRef = doc(targetsRef);
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  const existingUser = userSnap.exists() ? userSnap.data() : null;
  const activeTargetPatch = buildActiveTargetPatch(newTargetRef.id, safeTarget);
  const canonicalUserDocument = buildCanonicalUserDocument({
    uid,
    existingUser,
    activeTarget: activeTargetPatch.activeTarget,
    writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
    createdAt: getExistingCreatedAt(userSnap),
    updatedAt: serverTimestamp(),
  });
  const batch = writeBatch(db);
  batch.set(newTargetRef, targetDoc);
  batch.set(userRef, canonicalUserDocument);
  try {
    await batch.commit();
  } catch (error) {
    if (!userSnap.exists() || !isPermissionDeniedError(error)) throw error;
    const fallbackBatch = writeBatch(db);
    fallbackBatch.set(newTargetRef, targetDoc);
    fallbackBatch.set(userRef, { ...activeTargetPatch, updatedAt: serverTimestamp() }, { merge: true });
    await fallbackBatch.commit();
  }
  return { id: newTargetRef.id, ...targetDoc };
}
