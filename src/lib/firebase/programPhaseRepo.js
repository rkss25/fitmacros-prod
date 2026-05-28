import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';

import {
  buildProgramPhaseFromTarget,
  sanitizeProgramPhaseForWrite,
  sortProgramPhases,
} from '../../domain/programPhases';
import { getTodayKey } from '../utils/date';
import { runResilientRead } from '../network/resilientReads';
import { runResilientWrite } from '../network/resilientFirestore';
import { criticalReadPolicies } from '../network/readPolicy';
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

export async function saveProgramPhase(uid, phaseInput = {}) {
  assertNoProtectedUserFields(phaseInput, 'Program phase save');

  const safePhase = sanitizeProgramPhaseForWrite({
    ...phaseInput,
    startDayKey: phaseInput.startDayKey || getTodayKey(),
  });
  const phaseId = String(phaseInput.phaseId || phaseInput.id || buildProgramPhaseId(safePhase));
  const now = new Date();

  await runResilientWrite({
    operationName: 'save_program_phase',
    dedupeKeyParts: [uid, phaseId, safePhase.phaseType, safePhase.startDayKey],
    action: () =>
      setDoc(
        getProgramPhaseRef(uid, phaseId),
        {
          ...buildProgramPhaseDocumentPayload(safePhase),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ),
  });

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

  return runResilientRead({
    operationName: 'list_program_phases',
    dedupeKeyParts: [uid, maxResults],
    fallbackMessage: 'Unable to load your program phases right now.',
    ...criticalReadPolicies.listDailySummaries,
    action: async () => {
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
}
