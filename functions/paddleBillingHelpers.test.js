const assert = require('node:assert/strict');
const crypto = require('crypto');
const test = require('node:test');

const {
  buildPaddleCustomerPayload,
  buildPaddlePortalSessionPayload,
  buildPaddleSubscriptionSyncPayload,
  normalizeBillingInterval,
  resolvePaddleBaseUrl,
  resolvePaddlePriceId,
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

test('resolves Paddle price ids by billing interval', () => {
  const config = {
    paddleMonthlyPriceId: 'pri_monthly',
    paddleAnnualPriceId: 'pri_annual',
  };

  assert.equal(resolvePaddlePriceId('monthly', config), 'pri_monthly');
  assert.equal(resolvePaddlePriceId('annual', config), 'pri_annual');
});

test('builds customer and portal session payloads safely', () => {
  assert.deepEqual(
    buildPaddleCustomerPayload({ email: 'user@example.com', displayName: 'Ronel', uid: 'uid-1' }),
    {
      email: 'user@example.com',
      name: 'Ronel',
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
      scheduled_change: { action: 'cancel', effective_at: '2026-01-20T00:00:00Z' },
      items: [
        {
          price: { id: 'pri_monthly' },
          trial_dates: { ends_at: '2026-01-10T00:00:00Z' },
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
