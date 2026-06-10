const crypto = require('crypto');

const PADDLE_PROVIDER = 'paddle';
const PADDLE_ENVIRONMENTS = Object.freeze({
  SANDBOX: 'sandbox',
  LIVE: 'live',
});

function normalizePaddleEnvironment(value = PADDLE_ENVIRONMENTS.SANDBOX) {
  const normalized = String(value || '')
    .trim()
    .toLowerCase();

  return normalized === PADDLE_ENVIRONMENTS.LIVE
    ? PADDLE_ENVIRONMENTS.LIVE
    : PADDLE_ENVIRONMENTS.SANDBOX;
}

function resolvePaddleBaseUrl(environment = PADDLE_ENVIRONMENTS.SANDBOX) {
  return normalizePaddleEnvironment(environment) === PADDLE_ENVIRONMENTS.LIVE
    ? 'https://api.paddle.com'
    : 'https://sandbox-api.paddle.com';
}

function normalizeBillingInterval(value = 'monthly') {
  const normalized = String(value || '')
    .trim()
    .toLowerCase();

  return normalized === 'annual' || normalized === 'yearly'
    ? 'annual'
    : 'monthly';
}

function resolvePaddlePriceId(billingInterval, config = {}) {
  return normalizeBillingInterval(billingInterval) === 'annual'
    ? String(config.paddleAnnualPriceId || '').trim()
    : String(config.paddleMonthlyPriceId || '').trim();
}

function isPaddleSubscriptionActive(status = '') {
  return ['active', 'trialing', 'past_due'].includes(
    String(status || '')
      .trim()
      .toLowerCase()
  );
}

function buildPaddleCustomData({ uid, billingInterval = 'monthly' } = {}) {
  return {
    firebaseUid: String(uid || '').trim(),
    billingInterval: normalizeBillingInterval(billingInterval),
    billingProvider: PADDLE_PROVIDER,
    product: 'fitmacros_premium',
  };
}

function buildPaddleCustomerPayload({ email = '', displayName = '', uid = '' } = {}) {
  return {
    email: String(email || '').trim(),
    ...(displayName ? { name: String(displayName || '').trim() } : {}),
    custom_data: {
      firebaseUid: String(uid || '').trim(),
      billingProvider: PADDLE_PROVIDER,
    },
  };
}

function buildPaddlePortalSessionPayload(subscriptionId = '') {
  const normalizedSubscriptionId = String(subscriptionId || '').trim();

  return normalizedSubscriptionId
    ? { subscription_ids: [normalizedSubscriptionId] }
    : {};
}

function getPrimaryPaddlePriceId(subscription = {}) {
  const item = Array.isArray(subscription?.items) ? subscription.items[0] : null;
  return String(item?.price?.id || item?.price_id || '').trim();
}

function getPaddleTrialEndsAt(subscription = {}) {
  const item = Array.isArray(subscription?.items)
    ? subscription.items.find((entry) => entry?.trial_dates?.ends_at) || subscription.items[0]
    : null;

  return String(item?.trial_dates?.ends_at || '').trim();
}

function getPaddleCurrentPeriodEnd(subscription = {}) {
  return String(
    subscription?.current_billing_period?.ends_at ||
      subscription?.next_billed_at ||
      subscription?.scheduled_change?.effective_at ||
      subscription?.canceled_at ||
      ''
  ).trim();
}

function isPaddleCancelAtPeriodEnd(subscription = {}) {
  return String(subscription?.scheduled_change?.action || '')
    .trim()
    .toLowerCase() === 'cancel';
}

function getPaddleSubscriptionUid(subscription = {}) {
  return String(
    subscription?.custom_data?.firebaseUid ||
      subscription?.custom_data?.firebase_uid ||
      subscription?.custom_data?.uid ||
      ''
  ).trim();
}

function getPaddleTransactionUid(transaction = {}) {
  return String(
    transaction?.custom_data?.firebaseUid ||
      transaction?.custom_data?.firebase_uid ||
      transaction?.custom_data?.uid ||
      ''
  ).trim();
}

function buildPaddleSubscriptionSyncPayload(subscription, premiumEntitlements, freeEntitlements) {
  const active = isPaddleSubscriptionActive(subscription?.status);
  const customerId = String(subscription?.customer_id || '').trim();
  const subscriptionId = String(subscription?.id || '').trim();
  const status = String(subscription?.status || (active ? 'active' : 'inactive'));
  const priceId = getPrimaryPaddlePriceId(subscription);
  const billingInterval = normalizeBillingInterval(
    subscription?.custom_data?.billingInterval ||
      subscription?.billing_cycle?.interval ||
      (priceId ? '' : 'monthly')
  );
  const cancelAtPeriodEnd = isPaddleCancelAtPeriodEnd(subscription);

  return {
    entitlement: {
      active,
      plan: active ? 'premium' : 'free',
      status,
      source: 'backend',
      provider: PADDLE_PROVIDER,
      billingProvider: PADDLE_PROVIDER,
      paddleCustomerId: customerId,
      paddleSubscriptionId: subscriptionId,
      paddlePriceId: priceId,
      billingInterval,
      cancelAtPeriodEnd,
      entitlements: active ? premiumEntitlements : freeEntitlements,
    },
    subscriptionState: {
      paddleCustomerId: customerId,
      paddleSubscriptionId: subscriptionId,
      paddlePriceId: priceId,
      status: String(subscription?.status || ''),
      plan: active ? 'premium' : 'free',
      provider: PADDLE_PROVIDER,
      billingProvider: PADDLE_PROVIDER,
      billingInterval,
      cancelAtPeriodEnd,
    },
  };
}

function parsePaddleSignatureHeader(signatureHeader = '') {
  return String(signatureHeader || '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((parts, part) => {
      const separatorIndex = part.indexOf('=');

      if (separatorIndex === -1) {
        return parts;
      }

      const key = part.slice(0, separatorIndex).trim();
      const value = part.slice(separatorIndex + 1).trim();

      if (key && value) {
        parts[key] = value;
      }

      return parts;
    }, {});
}

function timingSafeEqualHex(expectedHex = '', actualHex = '') {
  const expected = Buffer.from(String(expectedHex || ''), 'hex');
  const actual = Buffer.from(String(actualHex || ''), 'hex');

  if (expected.length === 0 || actual.length === 0 || expected.length !== actual.length) {
    return false;
  }

  return crypto.timingSafeEqual(expected, actual);
}

function verifyPaddleWebhookSignature({ rawBody, signatureHeader, secretKey, toleranceSeconds = 300 } = {}) {
  const rawBodyText = Buffer.isBuffer(rawBody)
    ? rawBody.toString('utf8')
    : String(rawBody || '');
  const secret = String(secretKey || '').trim();
  const parsedSignature = parsePaddleSignatureHeader(signatureHeader);
  const timestamp = Number.parseInt(parsedSignature.ts || '', 10);
  const paddleSignature = String(parsedSignature.h1 || '').trim();

  if (!rawBodyText || !secret || !Number.isFinite(timestamp) || !paddleSignature) {
    return false;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const safeToleranceSeconds = Math.max(Number(toleranceSeconds) || 0, 0);

  if (safeToleranceSeconds > 0 && Math.abs(nowSeconds - timestamp) > safeToleranceSeconds) {
    return false;
  }

  const signedPayload = `${timestamp}:${rawBodyText}`;
  const computedSignature = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  return timingSafeEqualHex(computedSignature, paddleSignature);
}

module.exports = {
  PADDLE_PROVIDER,
  PADDLE_ENVIRONMENTS,
  normalizePaddleEnvironment,
  resolvePaddleBaseUrl,
  normalizeBillingInterval,
  resolvePaddlePriceId,
  isPaddleSubscriptionActive,
  buildPaddleCustomData,
  buildPaddleCustomerPayload,
  buildPaddlePortalSessionPayload,
  getPrimaryPaddlePriceId,
  getPaddleTrialEndsAt,
  getPaddleCurrentPeriodEnd,
  isPaddleCancelAtPeriodEnd,
  getPaddleSubscriptionUid,
  getPaddleTransactionUid,
  buildPaddleSubscriptionSyncPayload,
  parsePaddleSignatureHeader,
  verifyPaddleWebhookSignature,
};
