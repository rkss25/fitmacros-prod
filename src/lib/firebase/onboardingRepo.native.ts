import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

import { sanitizeOnboardingRecordForWrite } from '../../domain/onboardingRecord';
import { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
import { buildOnboardingRecordPayload } from './securityContract';
import { normalizeOnboardingRecordForRead } from './schemaCompatibility';

export const INITIAL_ONBOARDING_RECORD_ID = 'initial_profile';

function buildRef(uid: string, recordId = INITIAL_ONBOARDING_RECORD_ID) {
  return doc(getFirestore(), 'users', uid, 'onboarding_records', recordId);
}

function hasValidOnboardingRecordShape(data: Record<string, unknown> | undefined) {
  return Boolean(data && typeof data === 'object' && data.schemaVersion === 1 && data.writeScope === 'onboarding_record');
}

function normalizeSnapshotRecord(snapshot: { id: string; exists(): boolean; data(): Record<string, unknown> | undefined }) {
  if (!snapshot.exists()) return null;
  const data = snapshot.data();
  if (!hasValidOnboardingRecordShape(data)) return null;
  return normalizeOnboardingRecordForRead({ id: snapshot.id, ...data });
}

export async function getInitialOnboardingRecordResult(uid: string) {
  if (!uid) return { status: ONBOARDING_RECORD_READ_STATUS.MISSING, record: null, errorCode: '' };
  try {
    const snapshot = await getDoc(buildRef(uid));
    if (!snapshot.exists()) return { status: ONBOARDING_RECORD_READ_STATUS.MISSING, record: null, errorCode: '' };
    const record = normalizeSnapshotRecord(snapshot);
    return record
      ? { status: ONBOARDING_RECORD_READ_STATUS.LOADED, record, errorCode: '' }
      : { status: ONBOARDING_RECORD_READ_STATUS.INVALID, record: null, errorCode: 'invalid_shape' };
  } catch (error) {
    return {
      status: ONBOARDING_RECORD_READ_STATUS.FAILED,
      record: null,
      errorCode: String((error as { code?: string } | null)?.code || 'read_failed'),
    };
  }
}

export async function getInitialOnboardingRecord(uid: string) {
  const result = await getInitialOnboardingRecordResult(uid);
  return result.status === ONBOARDING_RECORD_READ_STATUS.LOADED ? result.record : null;
}

export async function saveInitialOnboardingRecord(uid: string, recordInput: Record<string, unknown>) {
  if (!uid) return null;
  const ref = buildRef(uid);
  const existing = await getDoc(ref);
  if (existing.exists()) return normalizeOnboardingRecordForRead({ id: existing.id, ...existing.data() });
  const safeRecord = sanitizeOnboardingRecordForWrite(recordInput);
  const payload = {
    ...buildOnboardingRecordPayload(safeRecord),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(ref, payload, { merge: false });
  return normalizeOnboardingRecordForRead({ id: INITIAL_ONBOARDING_RECORD_ID, ...payload });
}

export async function getOnboardingReport(uid: string, reportId = INITIAL_ONBOARDING_RECORD_ID) {
  if (!uid) return null;
  try {
    return normalizeSnapshotRecord(await getDoc(buildRef(uid, reportId)));
  } catch {
    return null;
  }
}

export async function getLatestOnboardingReport(uid: string) {
  return getOnboardingReport(uid, INITIAL_ONBOARDING_RECORD_ID);
}

export { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
