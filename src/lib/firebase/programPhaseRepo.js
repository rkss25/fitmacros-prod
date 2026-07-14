import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore/lite';

import {
  buildProgramPhaseFromTarget,
  sanitizeProgramPhaseForWrite,
  sortProgramPhases,
} from '../../domain/programPhases';
import { getTodayKey } from '../utils/date';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';
import { assertFirebaseWriteSucceeded, unwrapFirebaseReadResult } from './operationResultHelpers';
import {
  assertNoProtectedUserFields,
  buildProgramPhaseDocumentPayload,
} from './securityContract';
import { normalizeProgramPhaseDocumentForRead } from './schemaCompatibility';
import { db } from './client';

function getProgramPhaseCollectionRef(uid) {
  return collection(db, 'users', uid, 'program_phases');
}

function getProgramPhaseRef(uid, phaseId) {
  return doc(db, 'users', uid, 'program_phases', phaseId);
}

function buildProgramPhaseId(phase = {}) {
  const startDayKey = String(phase.startDayKey || getTodayKey()).trim() || getTodayKey();
  const phaseType = String(phase.phaseType || 'maintenance').trim() || 'maintenance';
  const targetId = String(phase.targetId || '').trim();

  return [startDayKey, phaseType, targetId].filter(Boolean).join('__');
}

function isValidFirestoreTimestamp(value) {
  return Boolean(value && typeof value === 'object' && typeof value.toDate === 'function');
}

function getExistingCreatedAt(snapshot) {
  if (!snapshot.exists()) return serverTimestamp();

  const existingCreatedAt = snapshot.data()?.createdAt;
  return isValidFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

export async function saveProgramPhase(uid, phaseInput = {}) {
  assertNoProtectedUserFields(phaseInput, 'Program phase save');

  const safePhase = sanitizeProgramPhaseForWrite({
    ...phaseInput,
    startDayKey: phaseInput.startDayKey || getTodayKey(),
  });
  const phaseId = String(phaseInput.phaseId || phaseInput.id || buildProgramPhaseId(safePhase));
  const now = new Date();

  assertFirebaseWriteSucceeded(await writeWithFirebaseSession({
    operationName: 'save_program_phase',
    uid,
    dedupeKeyParts: [uid, phaseId, safePhase.phaseType, safePhase.startDayKey],
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    idempotencyKey: `program_phase:${uid}:${phaseId}`,
    run: async () => {
      const ref = getProgramPhaseRef(uid, phaseId);
      const existingSnap = await getDoc(ref);

      return setDoc(
        ref,
        {
          ...buildProgramPhaseDocumentPayload(safePhase),
          createdAt: getExistingCreatedAt(existingSnap),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    },
  }), 'Unable to save your program phase right now.');

  return normalizeProgramPhaseDocumentForRead({
    id: phaseId,
    phaseId,
    ...buildProgramPhaseDocumentPayload(safePhase),
    createdAt: now,
    updatedAt: now,
  });
}

export async function saveProgramPhaseFromTarget(uid, target = {}, options = {}) {
  const phaseInput = buildProgramPhaseFromTarget(target, options);
  return saveProgramPhase(uid, phaseInput);
}

export async function listProgramPhases(uid, options = {}) {
  const maxResults = Math.max(Math.min(Number(options?.limit || 24), 120), 1);

  const result = await readWithFirebaseSession({
    operationName: 'list_program_phases',
    uid,
    dedupeKeyParts: [uid, maxResults],
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.fallback,
    fallbackData: [],
    maxRetries: 2,
    run: async () => {
      const ref = getProgramPhaseCollectionRef(uid);
      const q = query(ref, orderBy('startDayKey', 'desc'), limit(maxResults));
      const snap = await getDocs(q);

      return sortProgramPhases(
        snap.docs
          .map((d) =>
            normalizeProgramPhaseDocumentForRead({
              id: d.id,
              phaseId: d.id,
              ...d.data(),
            })
          )
          .filter(Boolean)
      );
    },
  });

  return unwrapFirebaseReadResult(result, []);
}
