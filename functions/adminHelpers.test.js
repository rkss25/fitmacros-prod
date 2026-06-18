const assert = require('node:assert/strict');
const test = require('node:test');

const {
  assertAdminToken,
  buildAdminAuditPayload,
  buildAdminJobRunPayload,
  normalizeLimit,
  serializeAdminAuditLog,
  serializeAdminJobRun,
} = require('./adminHelpers');

test('assertAdminToken accepts owner admin claims', () => {
  assert.deepEqual(assertAdminToken({ uid: 'owner-1', email: 'owner@test.com', admin: true, adminRole: 'owner' }), {
    uid: 'owner-1',
    email: 'owner@test.com',
    role: 'owner',
  });
});

test('assertAdminToken rejects missing or non-admin tokens', () => {
  assert.throws(() => assertAdminToken(null), /Authentication is required/);
  assert.throws(() => assertAdminToken({ uid: 'user-1', admin: false }), /Admin access is required/);
});

test('buildAdminAuditPayload sanitizes metadata and required fields', () => {
  const payload = buildAdminAuditPayload({
    admin: { uid: 'owner-1', email: 'owner@test.com', role: 'owner' },
    action: 'admin.test',
    targetType: 'system',
    metadata: { ok: true, count: 2, nested: { unsafe: true } },
  });

  assert.equal(payload.adminUid, 'owner-1');
  assert.equal(payload.action, 'admin.test');
  assert.equal(payload.schemaVersion, 1);
  assert.deepEqual(payload.metadata, { ok: true, count: 2, nested: '[object Object]' });
});

test('buildAdminJobRunPayload creates bounded job records', () => {
  const payload = buildAdminJobRunPayload({
    admin: { uid: 'owner-1', email: 'owner@test.com', role: 'owner' },
    type: 'admin.system.overview',
    summary: 'Read overview',
  });

  assert.equal(payload.requestedByUid, 'owner-1');
  assert.equal(payload.type, 'admin.system.overview');
  assert.equal(payload.status, 'completed');
  assert.equal(payload.schemaVersion, 1);
});

test('serializers return stable client-safe records', () => {
  const createdAt = { toMillis: () => Date.parse('2026-06-17T00:00:00.000Z') };

  assert.deepEqual(serializeAdminAuditLog({
    id: 'audit-1',
    data: () => ({ action: 'admin.read', status: 'success', createdAt }),
  }), {
    id: 'audit-1',
    action: 'admin.read',
    adminEmail: '',
    adminRole: '',
    targetType: '',
    targetId: '',
    status: 'success',
    summary: '',
    createdAt: '2026-06-17T00:00:00.000Z',
  });

  const jobRun = serializeAdminJobRun({
    id: 'job-1',
    data: () => ({ createdAt, resultSummary: { dueSchedules: 3, nested: { blocked: true } } }),
  });
  assert.equal(jobRun.createdAt, '2026-06-17T00:00:00.000Z');
  assert.deepEqual(jobRun.resultSummary, { dueSchedules: 3, nested: '[object Object]' });
});

test('normalizeLimit clamps admin list sizes', () => {
  assert.equal(normalizeLimit('1000'), 50);
  assert.equal(normalizeLimit('0'), 1);
  assert.equal(normalizeLimit('bad'), 25);
});
