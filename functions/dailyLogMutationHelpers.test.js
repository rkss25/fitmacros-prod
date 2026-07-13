const assert = require('node:assert/strict');
const test = require('node:test');

const {
  assertCanAccessDay,
  buildManualLogEntryId,
  buildManualLogIdempotencyKey,
  resolveHistoryAccessWindow,
} = require('./dailyLogMutationHelpers');

test('buildManualLogEntryId creates stable server ids from client action ids', () => {
  const key = buildManualLogIdempotencyKey({
    uid: 'user1',
    dayId: '2026-07-13',
    source: 'manual',
    clientActionId: 'log-1',
  });

  assert.equal(
    buildManualLogEntryId(key),
    buildManualLogEntryId(key)
  );
  assert.match(buildManualLogEntryId(key), /^fm_log_[a-f0-9]{24}$/);
});

test('free history window is limited to the most recent 7 days', () => {
  const window = resolveHistoryAccessWindow({
    serverAccess: { hasFullAccess: false },
    todayKey: '2026-07-13',
    requestedStartDayKey: '2026-01-01',
    requestedEndDayKey: '2026-12-31',
  });

  assert.equal(window.limited, true);
  assert.equal(window.startDayKey, '2026-07-07');
  assert.equal(window.endDayKey, '2026-07-13');
});

test('full access can request wider history ranges', () => {
  const window = resolveHistoryAccessWindow({
    serverAccess: { hasFullAccess: true },
    todayKey: '2026-07-13',
    requestedStartDayKey: '2026-01-01',
    requestedEndDayKey: '2026-12-31',
  });

  assert.equal(window.limited, false);
  assert.equal(window.startDayKey, '2026-01-01');
  assert.equal(window.endDayKey, '2026-12-31');
});

test('free users cannot access days outside the server history window', () => {
  assert.throws(
    () => assertCanAccessDay('2026-07-06', { hasFullAccess: false }, '2026-07-13'),
    /Free history is limited/
  );
  assert.equal(
    assertCanAccessDay('2026-07-07', { hasFullAccess: false }, '2026-07-13'),
    '2026-07-07'
  );
});
