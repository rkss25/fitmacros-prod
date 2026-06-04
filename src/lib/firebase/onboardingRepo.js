import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { sanitizeOnboardingRecordForWrite } from '../../domain/onboardingRecord';
import { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
import { runResilientRead } from '../network/resilientReads';
import { runResilientWrite } from '../network/resilientFirestore';
import { db } from './client';
import { buildOnboardingRecordPayload } from './securityContract';
import { normalizeOnboardingRecordForRead } from './schemaCompatibility';

export const INITIAL_ONBOARDING_RECORD_ID = 'initial_profile';

function buildOnboardingRecordRef(uid, recordId = INITIAL_ONBOARDING_RECORD_ID) {
  return doc(db, 'users', uid, 'onboarding_records', recordId);
}

function getReadErrorCode(error) {
  return String(error?.code || error?.reason || error?.name || 'read_failed').trim() || 'read_failed';
}

function buildOnboardingRecordReadResult(status, overrides = {}) {
  return {
    status,
    record: null,
    errorCode: '',
    ...overrides,
  };
}

export async function getInitialOnboardingRecordResult(uid) {
  if (!uid) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.MISSING);
  }

  try {
    const snap = await runResilientRead({
      operationName: 'get_initial_onboarding_record',
      dedupeKeyParts: [uid],
      fallbackMessage: 'Unable to load your onboarding record right now.',
      allowFallbackOnNetworkError: false,
      fallbackValue: null,
      action: async () => getDoc(buildOnboardingRecordRef(uid)),
    });

    if (!snap.exists()) {
      return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.MISSING);
    }

    const record = normalizeOnboardingRecordForRead({
      id: snap.id,
      ...snap.data(),
    });

    if (!record) {
      return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.INVALID, {
        errorCode: 'invalid_shape',
      });
    }

    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.LOADED, {
      record,
    });
  } catch (error) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.FAILED, {
      errorCode: getReadErrorCode(error),
    });
  }
}

export async function getInitialOnboardingRecord(uid) {
  const result = await getInitialOnboardingRecordResult(uid);
  return result.status === ONBOARDING_RECORD_READ_STATUS.LOADED ? result.record : null;
}

export async function saveInitialOnboardingRecord(uid, recordInput) {
  if (!uid) {
    return null;
  }

  const recordRef = buildOnboardingRecordRef(uid);

  return runResilientWrite({
    operationName: 'save_initial_onboarding_record',
    dedupeKeyParts: [uid, recordInput],
    action: async () => {
      const existing = await getDoc(recordRef);
      if (existing.exists()) {
        return normalizeOnboardingRecordForRead({
          id: existing.id,
          ...existing.data(),
        });
      }

      const safeRecord = sanitizeOnboardingRecordForWrite(recordInput);
      const payload = {
        ...buildOnboardingRecordPayload(safeRecord),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(recordRef, payload, { merge: false });

      return normalizeOnboardingRecordForRead({
        id: INITIAL_ONBOARDING_RECORD_ID,
        ...payload,
      });
    },
  });
}


export async function getOnboardingReport(uid, reportId = INITIAL_ONBOARDING_RECORD_ID) {
  if (!uid) {
    return null;
  }

  return runResilientRead({
    operationName: 'get_onboarding_report',
    dedupeKeyParts: [uid, reportId],
    fallbackMessage: 'Unable to load your onboarding report right now.',
    allowFallbackOnNetworkError: true,
    fallbackValue: null,
    action: async () => {
      const snap = await getDoc(buildOnboardingRecordRef(uid, reportId));

      if (!snap.exists()) {
        return null;
      }

      return normalizeOnboardingRecordForRead({
        id: snap.id,
        ...snap.data(),
      });
    },
  });
}

export async function getLatestOnboardingReport(uid) {
  return getOnboardingReport(uid, INITIAL_ONBOARDING_RECORD_ID);
}

export { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
