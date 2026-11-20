'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  checkBillingStateMutation,
  getPremiumReconciliationPolicy,
  isAllowedRevenueCatEnvironment,
  readProviderWebhookEvent,
} = require('./billingEventGuards');
const NOW = Date.parse('2026-11-20T12:00:00Z');
const when = (n) => NOW - n * 1000;
const candidate = (provider, id, ageSeconds, currentSubscription = {}, currentEntitlement = {}, options = {}) =>
  checkBillingStateMutation({
    provider, event: { id, occurredAtMs: when(ageSeconds) }, currentSubscription,
    currentEntitlement, nowMs: NOW, incomingActive: true, ...options,
  });

test('Paddle and RevenueCat event times come from signed provider payloads, never local arrival time', () => {
  assert.deepEqual(readProviderWebhookEvent('paddle', { event_id:'evt1', occurred_at:'2026-11-20T11:59:00Z' }), { id:'evt1', occurredAtMs:when(60) });
  assert.deepEqual(readProviderWebhookEvent('revenuecat', { id:'evt2', event_timestamp_ms:when(30) }), { id:'evt2', occurredAtMs:when(30) });
  assert.equal(readProviderWebhookEvent('paddle', { event_id:'evt3' }).occurredAtMs, 0);
});

test('same ID, distinct older ID and equal-time ambiguous events cannot supersede accepted event', () => {
  for (const provider of ['paddle', 'revenuecat']) {
    const first = candidate(provider, 'new', 10);
    assert.equal(first.accepted, true);
    const current = first.metadata;
    assert.equal(candidate(provider, 'new', 10, current).reason, 'already_applied_event');
    assert.equal(candidate(provider, 'old', 80, current).accepted, false);
    assert.equal(candidate(provider, 'different-same-time', 10, current).accepted, false);
    assert.equal(candidate(provider, 'newer', 2, current).accepted, true);
  }
});

test('reversed expired and renewed event delivery keeps the later event for same provider', () => {
  for (const provider of ['paddle', 'revenuecat']) {
    const renewed = candidate(provider, 'renewed', 10);
    const expired = candidate(provider, 'expired', 60, renewed.metadata, { provider, active:true }, { incomingActive:false });
    assert.equal(expired.accepted, false);
    const expiredFirst = candidate(provider, 'expired', 60, {}, { provider, active:true }, { incomingActive:false });
    const renewalLater = candidate(provider, 'renewed', 10, expiredFirst.metadata, { provider, active:false });
    assert.equal(renewalLater.accepted, true);
  }
});

test('concurrent decisions are serializable on transaction re-read of clock', () => {
  const same = candidate('revenuecat', 'txnA', 5);
  assert.equal(same.accepted, true);
  const afterTransactionReread = candidate('revenuecat', 'txnB', 10, same.metadata);
  assert.equal(afterTransactionReread.accepted, false);
});

test('invalid, future and missing event timestamps are rejected fail-closed', () => {
  assert.equal(checkBillingStateMutation({provider:'paddle',event:{id:'a',occurredAtMs:0},nowMs:NOW}).accepted,false);
  assert.equal(checkBillingStateMutation({provider:'revenuecat',event:{id:'a',occurredAtMs:NOW+3600000},nowMs:NOW}).accepted,false);
  assert.equal(checkBillingStateMutation({provider:'revenuecat',event:{id:'',occurredAtMs:when(1)},nowMs:NOW}).accepted,false);
});

test('newer Paddle reconciliation snapshot blocks older webhook, and stale concurrent snapshots cannot roll it back', () => {
  const snapshot = checkBillingStateMutation({ provider:'paddle', snapshotStartedAtMs:when(10), nowMs:NOW });
  assert.equal(snapshot.accepted,true);
  assert.equal(candidate('paddle', 'late', 15, snapshot.metadata).accepted,false);
  assert.equal(checkBillingStateMutation({provider:'paddle',snapshotStartedAtMs:when(20),currentSubscription:snapshot.metadata,nowMs:NOW}).accepted,false);
});

test('cross-provider downgrades cannot clobber active entitlement or subscription state', () => {
  const rcActive = { provider:'revenuecat', active:true };
  assert.equal(candidate('paddle','expired',5,{},rcActive,{incomingActive:false,existingActive:true}).accepted,false);
  assert.equal(checkBillingStateMutation({provider:'paddle',snapshotStartedAtMs:when(2),nowMs:NOW,currentEntitlement:rcActive,existingActive:true}).accepted,false);
  const paddleActive = { provider:'paddle', active:true };
  assert.equal(candidate('revenuecat','expired',5,{},paddleActive,{incomingActive:false,existingActive:true}).accepted,false);
  assert.equal(candidate('revenuecat','renewed',5,{},paddleActive,{incomingActive:true,existingActive:true}).accepted,true);
});

test('legacy provider sync clocks stop first post-upgrade stale webhook', () => {
  assert.equal(candidate('paddle','old',60,{lastPaddleSyncAt:new Date(when(20))}).accepted,false);
  assert.equal(candidate('revenuecat','old',60,{lastRevenueCatSyncAt:new Date(when(20))}).accepted,false);
});

test('RevenueCat is intentionally excluded from Paddle scheduled reconciliation, including legacy receipts', () => {
  assert.deepEqual(getPremiumReconciliationPolicy({provider:'revenuecat'}), {provider:'revenuecat',shouldSchedulePaddle:false,reason:'revenuecat_webhook_authoritative'});
  assert.equal(getPremiumReconciliationPolicy({provider:'paddle'}).shouldSchedulePaddle,true);
  assert.equal(getPremiumReconciliationPolicy({}).shouldSchedulePaddle,true);
});

test('RevenueCat sandbox events are not accepted under a production-only environment policy', () => {
  assert.equal(isAllowedRevenueCatEnvironment('SANDBOX','PRODUCTION'),false);
  assert.equal(isAllowedRevenueCatEnvironment('PRODUCTION','PRODUCTION'),true);
  assert.equal(isAllowedRevenueCatEnvironment('SANDBOX',''),false);
  assert.equal(isAllowedRevenueCatEnvironment('SANDBOX','SANDBOX'),true);
});
