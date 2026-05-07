const ACCOUNT_DELETION_MODES = Object.freeze({
  IMMEDIATE: 'immediate',
  GRACE: 'grace',
});

const ACCOUNT_DELETION_GRACE_PERIOD_MS = 7 * 24 * 60 * 60 * 1000;

function normalizeDeletionMode(value = '') {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === ACCOUNT_DELETION_MODES.IMMEDIATE) return ACCOUNT_DELETION_MODES.IMMEDIATE;
  if (normalized === ACCOUNT_DELETION_MODES.GRACE) return ACCOUNT_DELETION_MODES.GRACE;
  return '';
}

function buildAccountDeletionState({ uid = '', email = '', mode = ACCOUNT_DELETION_MODES.GRACE, nowMs = Date.now() } = {}) {
  const normalizedMode = normalizeDeletionMode(mode) || ACCOUNT_DELETION_MODES.GRACE;
  const expiresAtMs = normalizedMode === ACCOUNT_DELETION_MODES.GRACE
    ? nowMs + ACCOUNT_DELETION_GRACE_PERIOD_MS
    : null;

  return {
    uid: String(uid || '').trim(),
    email: String(email || '').trim(),
    mode: normalizedMode,
    status: normalizedMode === ACCOUNT_DELETION_MODES.GRACE ? 'pending' : 'processing',
    requestedAtMs: nowMs,
    expiresAtMs,
  };
}

function deriveAccountDeletionStatus(state = null, nowMs = Date.now()) {
  if (!state || typeof state !== 'object') return 'none';
  const rawStatus = String(state.status || '').trim().toLowerCase();
  if (rawStatus === 'deleted') return 'deleted';
  if (rawStatus === 'processing') return 'processing';
  if (rawStatus !== 'pending') return 'none';
  const expiresAtMs = Number(state.expiresAtMs || 0);
  if (expiresAtMs && expiresAtMs <= nowMs) return 'expired';
  return 'pending';
}

module.exports = {
  ACCOUNT_DELETION_MODES,
  ACCOUNT_DELETION_GRACE_PERIOD_MS,
  normalizeDeletionMode,
  buildAccountDeletionState,
  deriveAccountDeletionStatus,
};
