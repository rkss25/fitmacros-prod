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
  setDoc,
} from '@react-native-firebase/firestore';

import {
  buildProgramPhaseFromTarget,
  sanitizeProgramPhaseForWrite,
  sortProgramPhases,
} from '../../domain/programPhases';
import { getTodayKey } from '../utils/date';
import {
  assertNoProtectedUserFields,
  buildProgramPhaseDocumentPayload,
} from './securityContract';
import { normalizeProgramPhaseDocumentForRead } from './schemaCompatibility';

function buildProgramPhaseId(phase: Record<string, unknown> = {}) {
  const startDayKey = String(phase.startDayKey || getTodayKey()).trim() || getTodayKey();
  const phaseType = String(phase.phaseType || 'maintenance').trim() || 'maintenance';
  const targetId = String(phase.targetId || '').trim();
  return [startDayKey, phaseType, targetId].filter(Boolean).join('__');
}

function isValidFirestoreTimestamp(value: unknown) {
  return Boolean(value && typeof value === 'object' && typeof (value as { toDate?: unknown }).toDate === 'function');
}

function getExistingCreatedAt(snapshot: { exists(): boolean; data(): Record<string, unknown> | undefined }) {
  if (!snapshot.exists()) return serverTimestamp();
  const existingCreatedAt = snapshot.data()?.createdAt;
  return isValidFirestoreTimestamp(existingCreatedAt) ? existingCreatedAt : serverTimestamp();
}

export async function saveProgramPhase(uid: string, phaseInput: Record<string, unknown> = {}) {
  assertNoProtectedUserFields(phaseInput, 'Program phase save');
  const safePhase = sanitizeProgramPhaseForWrite({
    ...phaseInput,
    startDayKey: phaseInput.startDayKey || getTodayKey(),
  });
  const phaseId = String(phaseInput.phaseId || phaseInput.id || buildProgramPhaseId(safePhase));
  const ref = doc(getFirestore(), 'users', uid, 'program_phases', phaseId);
  const existingSnap = await getDoc(ref);
  const payload = buildProgramPhaseDocumentPayload(safePhase);
  const now = new Date();
  await setDoc(ref, {
    ...payload,
    createdAt: getExistingCreatedAt(existingSnap),
    updatedAt: serverTimestamp(),
  }, { merge: true });
  return normalizeProgramPhaseDocumentForRead({ id: phaseId, phaseId, ...payload, createdAt: now, updatedAt: now });
}

export async function saveProgramPhaseFromTarget(
  uid: string,
  target: Record<string, unknown> = {},
  options: Record<string, unknown> = {},
) {
  return saveProgramPhase(uid, buildProgramPhaseFromTarget(target, options));
}

export async function listProgramPhases(uid: string, options: Record<string, unknown> = {}) {
  if (!uid) return [];
  const maxResults = Math.max(Math.min(Number(options?.limit || 24), 120), 1);
  const ref = collection(getFirestore(), 'users', uid, 'program_phases');
  const snap = await getDocs(query(ref, orderBy('startDayKey', 'desc'), limit(maxResults)));
  return sortProgramPhases(snap.docs
    .map((d) => normalizeProgramPhaseDocumentForRead({ id: d.id, phaseId: d.id, ...d.data() }))
    .filter(Boolean));
}
