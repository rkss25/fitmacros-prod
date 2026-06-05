import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { sanitizeOnboardingRecordForWrite } from '../../domain/onboardingRecord';
import { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
import { db } from './client';
import { FIREBASE_READ_RESULT_STATUS, FIREBASE_WRITE_RESULT_STATUS } from './operationResult';
import { readWithFirebaseSession, writeWithFirebaseSession } from './operationRunner';
import { FIREBASE_READ_PRIORITY, FIREBASE_STALE_DATA_POLICY } from './readPolicy';
import { buildOnboardingRecordPayload } from './securityContract';
import { normalizeOnboardingRecordForRead } from './schemaCompatibility';
import { FIREBASE_WRITE_PRIORITY } from './writePolicy';

export const INITIAL_ONBOARDING_RECORD_ID = 'initial_profile';

function buildOnboardingRecordRef(uid, recordId = INITIAL_ONBOARDING_RECORD_ID) {
  return doc(db, 'users', uid, 'onboarding_records', recordId);
}

function buildOnboardingRecordReadResult(status, overrides = {}) {
  return {
    status,
    record: null,
    errorCode: '',
    ...overrides,
  };
}


function isFiniteNumberInRange(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isStringValue(value) {
  return typeof value === 'string';
}

function hasValidOnboardingRecordShape(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false;
  }

  return (
    isStringValue(data.startDate) &&
    isStringValue(data.sex) &&
    isStringValue(data.dateOfBirth) &&
    isFiniteNumberInRange(data.heightCm, 50, 300) &&
    isFiniteNumberInRange(data.currentWeightKg, 10, 700) &&
    isFiniteNumberInRange(data.targetWeightKg, 10, 700) &&
    isStringValue(data.activityLevel) &&
    isStringValue(data.goal) &&
    isFiniteNumberInRange(data.age, 0, 120) &&
    isFiniteNumberInRange(data.bmr, 0, 10000) &&
    isFiniteNumberInRange(data.tdee, 0, 15000) &&
    isFiniteNumberInRange(data.kcal, 0, 15000) &&
    isFiniteNumberInRange(data.proteinG, 0, 1000) &&
    isFiniteNumberInRange(data.carbsG, 0, 2000) &&
    isFiniteNumberInRange(data.fatG, 0, 1000) &&
    data.schemaVersion === 1 &&
    data.writeScope === 'onboarding_record'
  );
}

function isMissingSnapshot(snap) {
  return !snap || (typeof snap.exists === 'function' && !snap.exists());
}

function normalizeSnapshotRecord(snap) {
  if (!snap || typeof snap.data !== 'function') {
    return null;
  }

  const data = snap.data();

  if (!hasValidOnboardingRecordShape(data)) {
    return null;
  }

  return normalizeOnboardingRecordForRead({
    id: snap.id,
    ...data,
  });
}

function buildOnboardingRecordWriteError(result) {
  const reasonCode = result?.reasonCode || 'onboarding_record_write_failed';
  const error = new Error('Unable to save onboarding baseline right now.');
  error.code = reasonCode;
  error.reasonCode = reasonCode;
  return error;
}

function unwrapSavedOnboardingRecord(writeResult) {
  if (
    writeResult.status !== FIREBASE_WRITE_RESULT_STATUS.success &&
    writeResult.status !== FIREBASE_WRITE_RESULT_STATUS.alreadyApplied
  ) {
    throw buildOnboardingRecordWriteError(writeResult);
  }

  return writeResult.data?.record || writeResult.data || null;
}

export async function getInitialOnboardingRecordResult(uid) {
  if (!uid) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.MISSING);
  }

  const readResult = await readWithFirebaseSession({
    uid,
    operationName: 'profile.initial_onboarding_record',
    priority: FIREBASE_READ_PRIORITY.critical,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.none,
    dedupeKeyParts: [uid, INITIAL_ONBOARDING_RECORD_ID],
    missingAsNull: false,
    isMissing: isMissingSnapshot,
    run: async () => getDoc(buildOnboardingRecordRef(uid)),
  });

  if (readResult.status === FIREBASE_READ_RESULT_STATUS.missing) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.MISSING);
  }

  if (readResult.status === FIREBASE_READ_RESULT_STATUS.unavailable) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.FAILED, {
      errorCode: readResult.reasonCode || 'read_unavailable',
    });
  }

  if (readResult.status === FIREBASE_READ_RESULT_STATUS.rejected) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.FAILED, {
      errorCode: readResult.reasonCode || 'read_rejected',
    });
  }

  const record = normalizeSnapshotRecord(readResult.data);

  if (!record) {
    return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.INVALID, {
      errorCode: 'invalid_shape',
    });
  }

  return buildOnboardingRecordReadResult(ONBOARDING_RECORD_READ_STATUS.LOADED, {
    record,
  });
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
  const writeResult = await writeWithFirebaseSession({
    uid,
    operationName: 'profile.save_initial_onboarding_record',
    priority: FIREBASE_WRITE_PRIORITY.userAction,
    userAction: true,
    idempotencyKey: `${uid}:${INITIAL_ONBOARDING_RECORD_ID}`,
    requireIdempotencyForRetry: true,
    dedupeKeyParts: [uid, INITIAL_ONBOARDING_RECORD_ID],
    isAlreadyApplied: (result) => Boolean(result?.alreadyApplied),
    run: async () => {
      const existing = await getDoc(recordRef);
      if (existing.exists()) {
        return {
          alreadyApplied: true,
          record: normalizeOnboardingRecordForRead({
            id: existing.id,
            ...existing.data(),
          }),
        };
      }

      const safeRecord = sanitizeOnboardingRecordForWrite(recordInput);
      const payload = {
        ...buildOnboardingRecordPayload(safeRecord),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(recordRef, payload, { merge: false });

      return {
        record: normalizeOnboardingRecordForRead({
          id: INITIAL_ONBOARDING_RECORD_ID,
          ...payload,
        }),
      };
    },
  });

  return unwrapSavedOnboardingRecord(writeResult);
}

export async function getOnboardingReport(uid, reportId = INITIAL_ONBOARDING_RECORD_ID) {
  if (!uid) {
    return null;
  }

  const readResult = await readWithFirebaseSession({
    uid,
    operationName: 'profile.onboarding_report',
    priority: FIREBASE_READ_PRIORITY.passive,
    staleDataPolicy: FIREBASE_STALE_DATA_POLICY.none,
    dedupeKeyParts: [uid, reportId],
    missingAsNull: false,
    isMissing: isMissingSnapshot,
    run: async () => getDoc(buildOnboardingRecordRef(uid, reportId)),
  });

  if (readResult.status !== FIREBASE_READ_RESULT_STATUS.success) {
    return null;
  }

  return normalizeSnapshotRecord(readResult.data);
}

export async function getLatestOnboardingReport(uid) {
  return getOnboardingReport(uid, INITIAL_ONBOARDING_RECORD_ID);
}

export { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
