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

function resolvePaddleCheckoutPriceId(billingInterval, priceType = 'trial', config = {}) {
  const normalizedInterval = normalizeBillingInterval(billingInterval);
  const normalizedPriceType = String(priceType || '').trim().toLowerCase() === 'paid_only'
    ? 'paid_only'
    : 'trial';

  if (normalizedInterval === 'annual') {
    return normalizedPriceType === 'paid_only'
      ? String(config.paddleAnnualNoTrialPriceId || '').trim()
      : String(config.paddleAnnualTrialPriceId || config.paddleAnnualPriceId || '').trim();
  }

  return normalizedPriceType === 'paid_only'
    ? String(config.paddleMonthlyNoTrialPriceId || '').trim()
    : String(config.paddleMonthlyTrialPriceId || config.paddleMonthlyPriceId || '').trim();
}

function normalizePastDueGraceDays(value = 14) {
  const parsed = Number.parseInt(String(value || ''), 10);

  if (!Number.isFinite(parsed)) {
    return 14;
  }

  return Math.min(Math.max(parsed, 0), 90);
}

function timestampToMillis(value) {
  if (!value) {
    return 0;
  }

  if (typeof value.toMillis === 'function') {
    return Number(value.toMillis()) || 0;
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === 'object') {
    const seconds = Number(value.seconds ?? value._seconds);
    const nanoseconds = Number(value.nanoseconds ?? value._nanoseconds ?? 0);

    if (Number.isFinite(seconds)) {
      return seconds * 1000 + Math.floor((Number.isFinite(nanoseconds) ? nanoseconds : 0) / 1_000_000);
    }
  }

  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
}

function resolveNowMs(options = {}) {
  const nowMs = Number(options.nowMs);
  return Number.isFinite(nowMs) && nowMs > 0 ? nowMs : Date.now();
}

function isTimestampActive(value, nowMs) {
  const millis = timestampToMillis(value);
  return millis > 0 && nowMs <= millis;
}

function isPaddleSubscriptionActive(status = '', options = {}) {
  const normalizedStatus = String(status || '')
    .trim()
    .toLowerCase();
  const nowMs = resolveNowMs(options);
  const currentPeriodEndMs = timestampToMillis(options.currentPeriodEnd);
  const trialEndsAtMs = timestampToMillis(options.trialEndsAt);

  if (normalizedStatus === 'trialing') {
    const trialAccessEndMs = trialEndsAtMs || currentPeriodEndMs;
    return trialAccessEndMs > 0 && nowMs <= trialAccessEndMs;
  }

  if (normalizedStatus === 'active') {
    return currentPeriodEndMs > 0 && nowMs <= currentPeriodEndMs;
  }

  if (normalizedStatus !== 'past_due') {
    return false;
  }

  const graceDays = normalizePastDueGraceDays(options.pastDueGraceDays);

  if (graceDays <= 0 || currentPeriodEndMs <= 0) {
    return false;
  }

  return nowMs <= currentPeriodEndMs + graceDays * 24 * 60 * 60 * 1000;
}

function isPaddleEntitlementCurrentlyActive(data = {}, options = {}) {
  const provider = String(data.provider || data.billingProvider || '')
    .trim()
    .toLowerCase();

  if (provider !== PADDLE_PROVIDER) {
    return false;
  }

  const plan = String(data.plan || '')
    .trim()
    .toLowerCase();
  const hasPremiumIntent = plan === 'premium' || Boolean(data.active);
  const status = String(data.status || (hasPremiumIntent ? 'active' : ''))
    .trim()
    .toLowerCase();

  if (!hasPremiumIntent) {
    return false;
  }

  if (['active', 'trialing', 'past_due'].includes(status)) {
    return isPaddleSubscriptionActive(status, {
      currentPeriodEnd: data.currentPeriodEnd,
      trialEndsAt: data.trialEndsAt,
      pastDueGraceDays: data.pastDueGraceDays ?? options.pastDueGraceDays,
      nowMs: options.nowMs,
    });
  }

  if (Boolean(data.active) && ['canceled', 'cancelled'].includes(status)) {
    return isTimestampActive(data.currentPeriodEnd, resolveNowMs(options));
  }

  return false;
}

function buildPaddleCustomData({ uid, billingInterval = 'monthly' } = {}) {
  return {
    firebaseUid: String(uid || '').trim(),
    billingInterval: normalizeBillingInterval(billingInterval),
    billingProvider: PADDLE_PROVIDER,
    product: 'fitmacros_premium',
  };
}

function buildPaddleCustomerPayload({ email = '', uid = '' } = {}) {
  return {
    email: String(email || '').trim(),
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

function buildPaddleSubscriptionSyncPayload(subscription, premiumEntitlements, freeEntitlements, options = {}) {
  const currentPeriodEndText = getPaddleCurrentPeriodEnd(subscription);
  const trialEndsAtText = getPaddleTrialEndsAt(subscription);
  const active = isPaddleSubscriptionActive(subscription?.status, {
    ...options,
    currentPeriodEnd: currentPeriodEndText,
    trialEndsAt: trialEndsAtText,
  });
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
      pastDueGraceDays: String(subscription?.status || '').trim().toLowerCase() === 'past_due'
        ? normalizePastDueGraceDays(options.pastDueGraceDays)
        : null,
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
      pastDueGraceDays: String(subscription?.status || '').trim().toLowerCase() === 'past_due'
        ? normalizePastDueGraceDays(options.pastDueGraceDays)
        : null,
    },
  };
}

function selectBestPaddleSubscription(subscriptions = [], options = {}) {
  if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
    return null;
  }

  const scored = subscriptions
    .filter((subscription) => subscription && String(subscription.id || '').trim())
    .map((subscription) => {
      const status = String(subscription.status || '').trim().toLowerCase();
      const active = isPaddleSubscriptionActive(status, {
        ...options,
        currentPeriodEnd: getPaddleCurrentPeriodEnd(subscription),
        trialEndsAt: getPaddleTrialEndsAt(subscription),
      });
      const statusScore = active ? 3 : ['paused', 'canceled', 'cancelled'].includes(status) ? 1 : 2;
      const time = Date.parse(
        getPaddleCurrentPeriodEnd(subscription) ||
          subscription.updated_at ||
          subscription.created_at ||
          ''
      );

      return {
        subscription,
        score: statusScore,
        time: Number.isFinite(time) ? time : 0,
      };
    })
    .sort((a, b) => b.score - a.score || b.time - a.time);

  return scored[0]?.subscription || null;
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
  resolvePaddleCheckoutPriceId,
  normalizePastDueGraceDays,
  isPaddleSubscriptionActive,
  isPaddleEntitlementCurrentlyActive,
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
  selectBestPaddleSubscription,
  parsePaddleSignatureHeader,
  verifyPaddleWebhookSignature,
};
