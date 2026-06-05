import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore/lite';
import { sanitizeTargetForWrite } from '../../domain/targets';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from './operationResultHelpers';
import {
  assertNoProtectedUserFields,
  buildActiveTargetPatch,
  buildTargetDocumentPayload,
  buildCanonicalUserDocument,
  CLIENT_MUTATION_SCOPES,
} from './securityContract';
import {
  normalizeActiveTargetProjectionForRead,
  normalizeHistoricalTargetForRead,
} from './schemaCompatibility';
import { getTodayKey } from '../utils/date';
import { db } from './client';

function isValidFirestoreTimestamp(value) {
  return Boolean(value && typeof value === 'object' && typeof value.toDate === 'function');
}

function getExistingCreatedAt(snapshot) {
  if (!snapshot.exists()) return serverTimestamp();

  const existingCreatedAt = snapshot.data()?.createdAt;
  return isValidFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

function isPermissionDeniedError(error) {
  const code = String(error?.code || '').toLowerCase();
  const message = String(error?.message || '').toLowerCase();

  return (
    code.includes('permission-denied') ||
    message.includes('missing or insufficient permissions')
  );
}

function buildRulesSafePatch(patch) {
  return {
    ...patch,
    updatedAt: serverTimestamp(),
  };
}

async function getLatestHistoricalTarget(uid) {
  const targetsRef = collection(db, 'users', uid, 'targets');
  const latestTargetQuery = query(
    targetsRef,
    orderBy('createdAt', 'desc'),
    limit(1)
  );
  const snap = await getDocs(latestTargetQuery);

  if (snap.empty) {
    return null;
  }

  const latestTargetDoc = snap.docs[0];

  return normalizeHistoricalTargetForRead({
    targetId: latestTargetDoc.id,
    ...latestTargetDoc.data(),
  });
}

function hasUsableActiveTargetProjection(activeTarget) {
  return Boolean(
    activeTarget &&
      typeof activeTarget === 'object' &&
      typeof activeTarget.targetId === 'string' &&
      activeTarget.targetId.trim().length > 0
  );
}

export async function getActiveTarget(uid) {
  const result = await readWithFirebaseSession({
    operationName: 'get_active_target',
    uid,
    dedupeKeyParts: [uid],
    priority: FIREBASE_READ_PRIORITY.critical,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.none,
    maxRetries: 2,
    run: async () => {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        return null;
      }

      const userData = userSnap.data();
      const projectedActiveTarget = normalizeActiveTargetProjectionForRead(
        userData.activeTarget || null
      );

      if (hasUsableActiveTargetProjection(projectedActiveTarget)) {
        return projectedActiveTarget;
      }

      return getLatestHistoricalTarget(uid);
    },
  });

  return unwrapFirebaseReadResult(result, null);
}

export async function saveMacroTarget(uid, targetInput) {
  assertNoProtectedUserFields(targetInput, 'Macro target save');

  const targetsRef = collection(db, 'users', uid, 'targets');
  const effectiveFromDayKey =
    String(targetInput?.effectiveFromDayKey || getTodayKey()).trim() || getTodayKey();
  const safeTarget = {
    ...sanitizeTargetForWrite({
      ...targetInput,
      effectiveFromDayKey,
    }),
    effectiveFromDayKey,
  };
  const targetDoc = {
    ...buildTargetDocumentPayload(safeTarget),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const userRef = doc(db, 'users', uid);
  const newTargetRef = doc(targetsRef);

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'save_macro_target',
    uid,
    dedupeKeyParts: [uid, safeTarget],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `target:save:${uid}:${newTargetRef.id}`,
    run: async () => {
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
        if (!userSnap.exists() || !isPermissionDeniedError(error)) {
          throw error;
        }

        const fallbackBatch = writeBatch(db);
        fallbackBatch.set(newTargetRef, targetDoc);
        fallbackBatch.set(userRef, buildRulesSafePatch(activeTargetPatch), { merge: true });

        await fallbackBatch.commit();
      }
    },
  }), 'Unable to save your macro target right now.');

  return {
    id: newTargetRef.id,
    ...targetDoc,
  };
}

// FILE: /src/lib/firebase/targetRepo.js
