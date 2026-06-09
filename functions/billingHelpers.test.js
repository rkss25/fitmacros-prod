const test = require('node:test');
const assert = require('node:assert/strict');

const {
  parseAllowedOrigins,
  isAllowedOrigin,
  validateReturnOrigin,
  buildCheckoutSessionParams,
  buildPortalSessionParams,
  buildSubscriptionSyncPayload,
} = require('./billingHelpers');
const {
  BILLING_ENTITLEMENT_KEYS,
  PREMIUM_ENTITLEMENTS,
  FREE_ENTITLEMENTS,
} = require('./billingEntitlements');



test('billing entitlement payloads cover every premium feature key', () => {
  assert.deepEqual(Object.keys(PREMIUM_ENTITLEMENTS), BILLING_ENTITLEMENT_KEYS);
  assert.deepEqual(Object.keys(FREE_ENTITLEMENTS), BILLING_ENTITLEMENT_KEYS);
});

test('free billing entitlements keep history adjustment available only with other premium features locked', () => {
  assert.equal(FREE_ENTITLEMENTS.historyAdjustment, true);

  for (const entitlementKey of BILLING_ENTITLEMENT_KEYS) {
    if (entitlementKey !== 'historyAdjustment') {
      assert.equal(FREE_ENTITLEMENTS[entitlementKey], false);
    }
  }
});

test('parseAllowedOrigins normalizes and de-duplicates origins', () => {
  assert.deepEqual(parseAllowedOrigins(' https://fitmacros.app,https://fitmacros.app ,http://localhost:5173 '), [
    'https://fitmacros.app',
    'http://localhost:5173',
  ]);
});

test('validateReturnOrigin requires same origin as browser request when request origin exists', () => {
  const allowedOrigins = ['https://fitmacros.app'];

  assert.equal(
    validateReturnOrigin('https://fitmacros.app/dashboard', 'https://fitmacros.app', allowedOrigins),
    'https://fitmacros.app'
  );

  assert.equal(
    validateReturnOrigin('https://evil.example/path', 'https://fitmacros.app', allowedOrigins),
    ''
  );
});

test('isAllowedOrigin rejects disallowed origins when allowlist exists', () => {
  assert.equal(isAllowedOrigin('https://fitmacros.app', ['https://fitmacros.app']), true);
  assert.equal(isAllowedOrigin('https://evil.example', ['https://fitmacros.app']), false);
});

test('buildCheckoutSessionParams creates subscription session payload', () => {
  assert.deepEqual(
    buildCheckoutSessionParams({
      customerId: 'cus_123',
      returnOrigin: 'https://fitmacros.app',
      priceId: 'price_123',
      uid: 'user_123',
      billingInterval: 'annual',
      trialPeriodDays: 14,
    }),
    {
      mode: 'subscription',
      customer: 'cus_123',
      success_url: 'https://fitmacros.app?stripe=checkout-success',
      cancel_url: 'https://fitmacros.app?stripe=checkout-cancelled',
      line_items: [{ price: 'price_123', quantity: 1 }],
      allow_promotion_codes: true,
      subscription_data: {
        trial_period_days: 14,
        metadata: { firebaseUid: 'user_123', billingInterval: 'annual' },
      },
      metadata: { firebaseUid: 'user_123', billingInterval: 'annual' },
    }
  );
});

test('buildCheckoutSessionParams omits trial days when disabled', () => {
  const params = buildCheckoutSessionParams({
    customerId: 'cus_123',
    returnOrigin: 'https://fitmacros.app',
    priceId: 'price_123',
    uid: 'user_123',
    billingInterval: 'monthly',
    trialPeriodDays: 0,
  });

  assert.equal(params.subscription_data.trial_period_days, undefined);
  assert.deepEqual(params.metadata, {
    firebaseUid: 'user_123',
    billingInterval: 'monthly',
  });
});


test('buildPortalSessionParams includes optional portal configuration when provided', () => {
  assert.deepEqual(
    buildPortalSessionParams({
      customerId: 'cus_123',
      returnOrigin: 'https://fitmacros.app',
      portalConfigurationId: 'bpc_123',
    }),
    {
      customer: 'cus_123',
      return_url: 'https://fitmacros.app',
      configuration: 'bpc_123',
    }
  );
});

test('buildSubscriptionSyncPayload maps active subscriptions to premium entitlements', () => {
  assert.deepEqual(
    buildSubscriptionSyncPayload(
      {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'active',
        cancel_at_period_end: false,
      },
      PREMIUM_ENTITLEMENTS,
      FREE_ENTITLEMENTS
    ),
    {
      entitlement: {
        active: true,
        plan: 'premium',
        status: 'active',
        source: 'stripe',
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
        cancelAtPeriodEnd: false,
        entitlements: PREMIUM_ENTITLEMENTS,
      },
      subscriptionState: {
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
        status: 'active',
        plan: 'premium',
        cancelAtPeriodEnd: false,
      },
    }
  );
});

test('buildSubscriptionSyncPayload maps cancelled subscriptions to free entitlements', () => {
  const payload = buildSubscriptionSyncPayload(
    {
      id: 'sub_123',
      customer: 'cus_123',
      status: 'canceled',
      cancel_at_period_end: true,
    },
    PREMIUM_ENTITLEMENTS,
    FREE_ENTITLEMENTS
  );

  assert.equal(payload.entitlement.active, false);
  assert.equal(payload.entitlement.plan, 'free');
  assert.equal(payload.subscriptionState.plan, 'free');
  assert.deepEqual(payload.entitlement.entitlements, FREE_ENTITLEMENTS);
});
