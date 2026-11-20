const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getIngressBudgetDecision,
  ingressBudgetId,
  isValidObservabilityEnvelope,
  resolveIngressCallerIp,
  selectObservabilityBudgetShard,
} = require('./publicIngressRateHelpers');

test('trusted appended XFF peer is stable despite caller-supplied spoofed prefixes', () => {
  const a = { headers: { 'x-forwarded-for': '203.0.113.4, 192.0.2.15, 198.51.100.7' } };
  const b = { headers: { 'x-forwarded-for': '192.0.2.18, 192.0.2.15, 198.51.100.7' } };
  assert.equal(resolveIngressCallerIp(a), '192.0.2.15');
  assert.equal(resolveIngressCallerIp(b), '192.0.2.15');
  assert.equal(resolveIngressCallerIp({ headers: { 'x-forwarded-for': '203.0.113.55' }, socket: { remoteAddress: '127.0.0.1' } }), '127.0.0.1');
  assert.equal(resolveIngressCallerIp({ headers: {}, socket: {} }), 'unknown');
});

test('caller budget key is independent of email recipient, message route, and Origin', () => {
  const a = ingressBudgetId('magic_link:caller', '192.0.2.15');
  const b = ingressBudgetId('magic_link:caller', '192.0.2.15');
  assert.equal(a, b);
  assert.notEqual(a, ingressBudgetId('magic_link:caller', '192.0.2.16'));
  assert.notEqual(a, ingressBudgetId('observability:caller', '192.0.2.15'));
  assert.equal(selectObservabilityBudgetShard('192.0.2.15'), selectObservabilityBudgetShard('192.0.2.15'));
  assert.ok(selectObservabilityBudgetShard('192.0.2.15') < 16);
});

test('fixed-window caller and global buckets deny above limit independent of event contents', () => {
  const budget = { windowMs: 60000, limit: 3 };
  const now = 120000;
  assert.deepEqual(getIngressBudgetDecision(budget, {}, now), {
    allowed: true, write: { windowStartedAtMs: now, count: 1 },
  });
  assert.deepEqual(getIngressBudgetDecision(budget, { windowStartedAtMs: now, count: 2 }, now), {
    allowed: true, write: { windowStartedAtMs: now, count: 3 },
  });
  assert.deepEqual(getIngressBudgetDecision(budget, { windowStartedAtMs: now, count: 3 }, now+500), {
    allowed: false, retryAfterMs: 59500,
  });
  assert.equal(getIngressBudgetDecision(budget, { windowStartedAtMs: now, count: 3 }, now+60000).allowed, true);
});

test('existing per-recipient cooldown remains unchanged', () => {
  const budget = { windowMs: 120000, limit: 1, mode: 'cooldown' };
  assert.equal(getIngressBudgetDecision(budget, { lastRequestAtMs: 10000 }, 11000).allowed, false);
  assert.deepEqual(getIngressBudgetDecision(budget, { lastRequestAtMs: 10000 }, 130000), {
    allowed: true, write: { lastRequestAtMs: 130000 },
  });
});

test('malformed or unbounded public diagnostic records fail schema admission', () => {
  assert.equal(isValidObservabilityEnvelope({ type: 'error', payload: { message: 'oops' }, context: { route: '/app' } }), true);
  assert.equal(isValidObservabilityEnvelope({ type: 'error', payload: {} }), true);
  assert.equal(isValidObservabilityEnvelope({ type: '' }), false);
  assert.equal(isValidObservabilityEnvelope({ type: 'error', payload: [] }), false);
  assert.equal(isValidObservabilityEnvelope({ type: 'error', payload: { message: 'a'.repeat(25000) } }), false);
  assert.equal(isValidObservabilityEnvelope(['error']), false);
});

test('bad budget limits fail closed while retaining existing 500ms meal-photo window support', () => {
  assert.throws(() => getIngressBudgetDecision({windowMs: 0, limit: 30}), /Invalid/);
  assert.throws(() => getIngressBudgetDecision({windowMs: 60000, limit: 0}), /Invalid/);
  assert.equal(getIngressBudgetDecision({ windowMs: 500, limit: 1, mode: 'cooldown' }, {}, 1000).allowed, true);
});

test('budget does not reset when clocks briefly run backward across instances', () => {
  assert.equal(getIngressBudgetDecision({ windowMs: 60000, limit: 3 },
    { windowStartedAtMs: 120000, count: 3 }, 119990).allowed, false);
  assert.equal(getIngressBudgetDecision({ windowMs: 60000, limit: 1, mode: 'cooldown' },
    { lastRequestAtMs: 120000 }, 119990).allowed, false);
});

test('SEC-03 endpoints consume shared durable budgets instead of per-message process throttles', () => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const index = readFileSync(join(__dirname, 'index.js'), 'utf8');
  const ingest = index.split('exports.ingestObservabilityRecord = onRequest(')[1]?.split('exports.createPaddlePortalSession = onRequest(')[0] || '';
  const email = index.split('exports.requestEmailSignInLink = onRequest(')[1]?.split('exports.submitContact = onRequest(')[0] || '';
  assert.ok(ingest.includes('consumeDurableIngressBudgets('));
  assert.ok(ingest.includes('isValidObservabilityEnvelope('));
  assert.ok(!ingest.includes('shouldThrottleObservabilityRecord('));
  assert.ok(!index.includes('observabilityThrottleBuckets'));
  assert.ok(email.includes("ingressBudgetId('magic_link:caller', caller)"));
  assert.ok(email.includes("ingressBudgetId('magic_link:global-shard', shard)"));
  assert.ok(index.includes('Promise.all(refs.map((ref) => transaction.get(ref)))'));
  assert.ok(index.includes('additionalBudgets: ['));
});
