const assert = require('node:assert/strict');
const crypto = require('crypto');
const test = require('node:test');

const {
  buildPaddleCustomerPayload,
  buildPaddlePortalSessionPayload,
  buildPaddleSubscriptionSyncPayload,
  isPaddleEntitlementCurrentlyActive,
  isPaddleSubscriptionActive,
  normalizeBillingInterval,
  resolvePaddleBaseUrl,
  resolvePaddlePriceId,
  resolvePaddleCheckoutPriceId,
  selectBestPaddleSubscription,
  verifyPaddleWebhookSignature,
} = require('./paddleBillingHelpers');

test('normalizes Paddle environment and billing intervals', () => {
  assert.equal(resolvePaddleBaseUrl('sandbox'), 'https://sandbox-api.paddle.com');
  assert.equal(resolvePaddleBaseUrl('live'), 'https://api.paddle.com');
  assert.equal(resolvePaddleBaseUrl('unexpected'), 'https://sandbox-api.paddle.com');
  assert.equal(normalizeBillingInterval('yearly'), 'annual');
  assert.equal(normalizeBillingInterval('annual'), 'annual');
  assert.equal(normalizeBillingInterval('monthly'), 'monthly');
});

test('resolves Paddle price ids by billing interval and trial eligibility', () => {
  const config = {
    paddleMonthlyPriceId: 'pri_monthly_legacy',
    paddleAnnualPriceId: 'pri_annual_legacy',
    paddleMonthlyTrialPriceId: 'pri_monthly_trial',
    paddleAnnualTrialPriceId: 'pri_annual_trial',
    paddleMonthlyNoTrialPriceId: 'pri_monthly_paid',
    paddleAnnualNoTrialPriceId: 'pri_annual_paid',
  };

  assert.equal(resolvePaddlePriceId('monthly', config), 'pri_monthly_legacy');
  assert.equal(resolvePaddlePriceId('annual', config), 'pri_annual_legacy');
  assert.equal(resolvePaddleCheckoutPriceId('monthly', 'trial', config), 'pri_monthly_trial');
  assert.equal(resolvePaddleCheckoutPriceId('annual', 'trial', config), 'pri_annual_trial');
  assert.equal(resolvePaddleCheckoutPriceId('monthly', 'paid_only', config), 'pri_monthly_paid');
  assert.equal(resolvePaddleCheckoutPriceId('annual', 'paid_only', config), 'pri_annual_paid');
});

test('builds customer and portal session payloads safely', () => {
  assert.deepEqual(
    buildPaddleCustomerPayload({ email: 'user@example.com', uid: 'uid-1' }),
    {
      email: 'user@example.com',
      custom_data: {
        firebaseUid: 'uid-1',
        billingProvider: 'paddle',
      },
    }
  );

  assert.deepEqual(buildPaddlePortalSessionPayload('sub_123'), {
    subscription_ids: ['sub_123'],
  });
  assert.deepEqual(buildPaddlePortalSessionPayload(''), {});
});

test('builds Paddle subscription sync payloads using backend entitlement source', () => {
  const payload = buildPaddleSubscriptionSyncPayload(
    {
      id: 'sub_123',
      customer_id: 'ctm_123',
      status: 'trialing',
      billing_cycle: { interval: 'month', frequency: 1 },
      scheduled_change: { action: 'cancel', effective_at: '2999-01-20T00:00:00Z' },
      items: [
        {
          price: { id: 'pri_monthly' },
          trial_dates: { ends_at: '2999-01-10T00:00:00Z' },
        },
      ],
    },
    { adFree: true },
    { adFree: false }
  );

  assert.equal(payload.entitlement.active, true);
  assert.equal(payload.entitlement.plan, 'premium');
  assert.equal(payload.entitlement.source, 'backend');
  assert.equal(payload.entitlement.provider, 'paddle');
  assert.equal(payload.entitlement.paddleCustomerId, 'ctm_123');
  assert.equal(payload.entitlement.paddleSubscriptionId, 'sub_123');
  assert.equal(payload.entitlement.paddlePriceId, 'pri_monthly');
  assert.equal(payload.entitlement.cancelAtPeriodEnd, true);
});



test('expires active and trialing Paddle subscriptions when their access window has passed', () => {
  const nowMs = Date.parse('2026-01-20T00:00:00Z');

  assert.equal(
    isPaddleSubscriptionActive('active', {
      currentPeriodEnd: '2026-01-21T00:00:00Z',
      nowMs,
    }),
    true
  );

  assert.equal(
    isPaddleSubscriptionActive('active', {
      currentPeriodEnd: '2026-01-19T00:00:00Z',
      nowMs,
    }),
    false
  );

  assert.equal(
    isPaddleSubscriptionActive('trialing', {
      trialEndsAt: '2026-01-19T00:00:00Z',
      nowMs,
    }),
    false
  );
});

test('validates stored Paddle entitlements against their expiry timestamps', () => {
  const nowMs = Date.parse('2026-01-20T00:00:00Z');

  assert.equal(
    isPaddleEntitlementCurrentlyActive({
      active: true,
      plan: 'premium',
      status: 'active',
      provider: 'paddle',
      currentPeriodEnd: '2026-01-21T00:00:00Z',
    }, { nowMs }),
    true
  );

  assert.equal(
    isPaddleEntitlementCurrentlyActive({
      active: true,
      plan: 'premium',
      status: 'active',
      provider: 'paddle',
      currentPeriodEnd: '2026-01-19T00:00:00Z',
    }, { nowMs }),
    false
  );

  assert.equal(
    isPaddleEntitlementCurrentlyActive({
      active: true,
      plan: 'premium',
      status: 'active',
      currentPeriodEnd: '2026-01-21T00:00:00Z',
    }, { nowMs }),
    false
  );
});

test('applies an explicit past_due grace policy', () => {
  const nowMs = Date.parse('2026-01-20T00:00:00Z');

  assert.equal(
    isPaddleSubscriptionActive('past_due', {
      currentPeriodEnd: '2026-01-15T00:00:00Z',
      pastDueGraceDays: 14,
      nowMs,
    }),
    true
  );

  assert.equal(
    isPaddleSubscriptionActive('past_due', {
      currentPeriodEnd: '2026-01-01T00:00:00Z',
      pastDueGraceDays: 14,
      nowMs,
    }),
    false
  );
});

test('selects the best Paddle subscription for reconciliation', () => {
  const selected = selectBestPaddleSubscription([
    { id: 'sub_old', status: 'canceled', canceled_at: '2026-01-01T00:00:00Z' },
    { id: 'sub_active', status: 'active', current_billing_period: { ends_at: '2026-02-01T00:00:00Z' } },
  ]);

  assert.equal(selected.id, 'sub_active');
});

test('verifies Paddle webhook signatures with the raw body', () => {
  const secretKey = 'pdl_ntfset_test_secret';
  const rawBody = JSON.stringify({ event_id: 'evt_123', event_type: 'subscription.created' });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(`${timestamp}:${rawBody}`, 'utf8')
    .digest('hex');

  assert.equal(
    verifyPaddleWebhookSignature({
      rawBody,
      secretKey,
      signatureHeader: `ts=${timestamp};h1=${signature}`,
      toleranceSeconds: 300,
    }),
    true
  );

  assert.equal(
    verifyPaddleWebhookSignature({
      rawBody: `${rawBody} `,
      secretKey,
      signatureHeader: `ts=${timestamp};h1=${signature}`,
      toleranceSeconds: 300,
    }),
    false
  );
});
