const assert = require('node:assert/strict');
const test = require('node:test');

const {
  buildRevenueCatSubscriptionSyncPayload,
  resolveRevenueCatAppUserId,
  verifyRevenueCatWebhookAuthorization,
} = require('./revenueCatBillingHelpers');

const premiumEntitlements = { adFree: true, unlimitedTemplates: true };
const freeEntitlements = { adFree: false, unlimitedTemplates: false };

test('verifies RevenueCat dashboard authorization header exactly', () => {
  assert.equal(verifyRevenueCatWebhookAuthorization({ authorizationHeader: 'Bearer rc_secret', expectedAuthorization: 'Bearer rc_secret' }), true);
  assert.equal(verifyRevenueCatWebhookAuthorization({ authorizationHeader: 'Bearer wrong', expectedAuthorization: 'Bearer rc_secret' }), false);
  assert.equal(verifyRevenueCatWebhookAuthorization({ authorizationHeader: 'Bearer rc_secret', expectedAuthorization: '' }), false);
});

test('resolves a stable Firebase uid before RevenueCat anonymous aliases', () => {
  assert.equal(resolveRevenueCatAppUserId({
    app_user_id: '$RCAnonymousID:abc',
    original_app_user_id: '$RCAnonymousID:def',
    aliases: ['$RCAnonymousID:ghi', 'firebase_uid_123'],
  }), 'firebase_uid_123');
});

test('builds active premium entitlement payload from initial purchase webhook', () => {
  const payload = buildRevenueCatSubscriptionSyncPayload({
    id: 'evt_1',
    type: 'INITIAL_PURCHASE',
    app_user_id: 'uid_123',
    entitlement_ids: ['premium'],
    environment: 'SANDBOX',
    store: 'APP_STORE',
    product_id: 'fitmacros_premium_annual',
    transaction_id: 'tx_1',
    original_transaction_id: 'otx_1',
    purchased_at_ms: Date.parse('2026-07-01T00:00:00.000Z'),
    expiration_at_ms: Date.parse('2026-08-01T00:00:00.000Z'),
    event_timestamp_ms: Date.parse('2026-07-01T00:00:03.000Z'),
  }, premiumEntitlements, freeEntitlements, { nowMs: Date.parse('2026-07-02T00:00:00.000Z') });

  assert.equal(payload.uid, 'uid_123');
  assert.equal(payload.entitlement.active, true);
  assert.equal(payload.entitlement.plan, 'premium');
  assert.equal(payload.entitlement.provider, 'revenuecat');
  assert.equal(payload.entitlement.billingInterval, 'annual');
  assert.deepEqual(payload.entitlement.entitlements, premiumEntitlements);
});

test('builds free entitlement payload from expiration webhook', () => {
  const payload = buildRevenueCatSubscriptionSyncPayload({
    id: 'evt_2',
    type: 'EXPIRATION',
    app_user_id: 'uid_123',
    entitlement_ids: ['premium'],
    product_id: 'fitmacros_premium_monthly',
    expiration_at_ms: Date.parse('2026-07-01T00:00:00.000Z'),
  }, premiumEntitlements, freeEntitlements, { nowMs: Date.parse('2026-07-02T00:00:00.000Z') });

  assert.equal(payload.entitlement.active, false);
  assert.equal(payload.entitlement.plan, 'free');
  assert.equal(payload.entitlement.status, 'expired');
  assert.deepEqual(payload.entitlement.entitlements, freeEntitlements);
});
