export const FIREBASE_READ_RESULT_STATUS = Object.freeze({
  success: 'success',
  missing: 'missing',
  unavailable: 'unavailable',
  rejected: 'rejected',
});

export const FIREBASE_WRITE_RESULT_STATUS = Object.freeze({
  success: 'success',
  alreadyApplied: 'already-applied',
  unavailable: 'unavailable',
  rejected: 'rejected',
});

function normalizeReasonCode(reasonCode) {
  return String(reasonCode || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function createReadResult(status, data = null, reasonCode = '') {
  return Object.freeze({
    status,
    data,
    reasonCode: normalizeReasonCode(reasonCode),
  });
}

export function createWriteResult(status, data = null, reasonCode = '') {
  return Object.freeze({
    status,
    data,
    reasonCode: normalizeReasonCode(reasonCode),
  });
}

export function readSuccess(data) {
  return createReadResult(FIREBASE_READ_RESULT_STATUS.success, data, '');
}

export function readMissing() {
  return createReadResult(FIREBASE_READ_RESULT_STATUS.missing, null, '');
}

export function readUnavailable(data = null, reasonCode = 'data_unavailable') {
  return createReadResult(FIREBASE_READ_RESULT_STATUS.unavailable, data, reasonCode);
}

export function readRejected(reasonCode = 'operation_rejected') {
  return createReadResult(FIREBASE_READ_RESULT_STATUS.rejected, null, reasonCode);
}

export function writeSuccess(data = null) {
  return createWriteResult(FIREBASE_WRITE_RESULT_STATUS.success, data, '');
}

export function writeAlreadyApplied(data = null) {
  return createWriteResult(FIREBASE_WRITE_RESULT_STATUS.alreadyApplied, data, '');
}

export function writeUnavailable(reasonCode = 'data_unavailable') {
  return createWriteResult(FIREBASE_WRITE_RESULT_STATUS.unavailable, null, reasonCode);
}

export function writeRejected(reasonCode = 'operation_rejected') {
  return createWriteResult(FIREBASE_WRITE_RESULT_STATUS.rejected, null, reasonCode);
}
