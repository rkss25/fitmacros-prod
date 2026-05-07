const test = require('node:test');
const assert = require('node:assert/strict');
const {
  ACCOUNT_DELETION_MODES,
  ACCOUNT_DELETION_GRACE_PERIOD_MS,
  normalizeDeletionMode,
  buildAccountDeletionState,
  deriveAccountDeletionStatus,
} = require('./accountDeletionHelpers');

test('normalizeDeletionMode accepts supported values only', () => {
  assert.equal(normalizeDeletionMode('immediate'), ACCOUNT_DELETION_MODES.IMMEDIATE);
  assert.equal(normalizeDeletionMode('grace'), ACCOUNT_DELETION_MODES.GRACE);
  assert.equal(normalizeDeletionMode('later'), '');
});

test('buildAccountDeletionState creates a pending grace-period state', () => {
  const nowMs = 1700000000000;
  const state = buildAccountDeletionState({ uid: 'uid-1', email: 'user@example.com', mode: 'grace', nowMs });
  assert.equal(state.uid, 'uid-1');
  assert.equal(state.email, 'user@example.com');
  assert.equal(state.status, 'pending');
  assert.equal(state.requestedAtMs, nowMs);
  assert.equal(state.expiresAtMs, nowMs + ACCOUNT_DELETION_GRACE_PERIOD_MS);
});

test('deriveAccountDeletionStatus resolves expired and deleted states', () => {
  const nowMs = 1700000000000;
  assert.equal(deriveAccountDeletionStatus({ status: 'pending', expiresAtMs: nowMs + 1000 }, nowMs), 'pending');
  assert.equal(deriveAccountDeletionStatus({ status: 'pending', expiresAtMs: nowMs - 1000 }, nowMs), 'expired');
  assert.equal(deriveAccountDeletionStatus({ status: 'deleted' }, nowMs), 'deleted');
});
