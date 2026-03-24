import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { sanitizeTargetForWrite } from '../../domain/targets';
import { runResilientWrite } from '../network/resilientFirestore';
import { runResilientRead } from '../network/resilientReads';
import { criticalReadPolicies } from '../network/readPolicy';
import {
  assertNoProtectedUserFields,
  buildActiveTargetPatch,
  buildTargetDocumentPayload,
} from './securityContract';
import {
  normalizeActiveTargetProjectionForRead,
  normalizeHistoricalTargetForRead,
} from './schemaCompatibility';
import { db } from './client';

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
  return runResilientRead({
    operationName: 'get_active_target',
    dedupeKeyParts: [uid],
    fallbackMessage: 'Unable to load your macro target right now.',
    ...criticalReadPolicies.getActiveTarget,
    action: async () => {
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
}

export async function saveMacroTarget(uid, targetInput) {
  assertNoProtectedUserFields(targetInput, 'Macro target save');

  const targetsRef = collection(db, 'users', uid, 'targets');
  const safeTarget = sanitizeTargetForWrite(targetInput);
  const targetDoc = {
    ...buildTargetDocumentPayload(safeTarget),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const userRef = doc(db, 'users', uid);

  const newTargetRef = await runResilientWrite({
    operationName: 'save_macro_target',
    dedupeKeyParts: [uid, safeTarget],
    action: async () => {
      const createdTargetRef = await addDoc(targetsRef, targetDoc);
      const activeTargetPatch = {
        ...buildActiveTargetPatch(createdTargetRef.id, safeTarget),
        updatedAt: serverTimestamp(),
      };

      await setDoc(userRef, activeTargetPatch, { merge: true });

      return createdTargetRef;
    },
  });

  return {
    id: newTargetRef.id,
    ...targetDoc,
  };
}

// FILE: /src/lib/firebase/targetRepo.js
