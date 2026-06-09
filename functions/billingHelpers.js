function normalizeOrigin(value) {
  const text = String(value || '').trim();

  if (!text) {
    return '';
  }

  try {
    const url = new URL(text);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return '';
    }

    return url.origin;
  } catch {
    return '';
  }
}

function parseAllowedOrigins(value) {
  return Array.from(
    new Set(
      String(value || '')
        .split(',')
        .map((entry) => normalizeOrigin(entry))
        .filter(Boolean)
    )
  );
}

function isAllowedOrigin(origin, allowedOrigins = []) {
  const normalizedOrigin = normalizeOrigin(origin);

  if (!normalizedOrigin) {
    return false;
  }

  if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0) {
    return true;
  }

  return allowedOrigins.includes(normalizedOrigin);
}

function validateReturnOrigin(returnUrl, requestOrigin = '', allowedOrigins = []) {
  const normalizedReturnOrigin = normalizeOrigin(returnUrl);
  const normalizedRequestOrigin = normalizeOrigin(requestOrigin);

  if (!normalizedReturnOrigin) {
    return '';
  }

  if (!isAllowedOrigin(normalizedReturnOrigin, allowedOrigins)) {
    return '';
  }

  if (
    normalizedRequestOrigin &&
    normalizedReturnOrigin !== normalizedRequestOrigin
  ) {
    return '';
  }

  return normalizedReturnOrigin;
}

function isSubscriptionActive(status = '') {
  return ['active', 'trialing', 'past_due'].includes(
    String(status || '')
      .trim()
      .toLowerCase()
  );
}

function buildCheckoutSessionParams({
  customerId,
  returnOrigin,
  priceId,
  uid,
  billingInterval = 'monthly',
  trialPeriodDays = 14,
}) {
  const normalizedTrialDays = Number.isFinite(Number(trialPeriodDays))
    ? Math.max(Math.floor(Number(trialPeriodDays)), 0)
    : 0;

  return {
    mode: 'subscription',
    customer: customerId,
    success_url: `${returnOrigin}?stripe=checkout-success`,
    cancel_url: `${returnOrigin}?stripe=checkout-cancelled`,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    allow_promotion_codes: true,
    subscription_data: {
      ...(normalizedTrialDays > 0 ? { trial_period_days: normalizedTrialDays } : {}),
      metadata: {
        firebaseUid: uid,
        billingInterval,
      },
    },
    metadata: {
      firebaseUid: uid,
      billingInterval,
    },
  };
}

function buildPortalSessionParams({
  customerId,
  returnOrigin,
  portalConfigurationId,
}) {
  return {
    customer: customerId,
    return_url: returnOrigin,
    configuration: portalConfigurationId || undefined,
  };
}

function buildSubscriptionSyncPayload(subscription, premiumEntitlements, freeEntitlements) {
  const active = isSubscriptionActive(subscription?.status);
  const customerId = String(subscription?.customer || '').trim();
  const subscriptionId = String(subscription?.id || '').trim();
  const status = String(subscription?.status || (active ? 'active' : 'inactive'));

  return {
    entitlement: {
      active,
      plan: active ? 'premium' : 'free',
      status,
      source: 'stripe',
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      cancelAtPeriodEnd: Boolean(subscription?.cancel_at_period_end),
      entitlements: active ? premiumEntitlements : freeEntitlements,
    },
    subscriptionState: {
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      status: String(subscription?.status || ''),
      plan: active ? 'premium' : 'free',
      cancelAtPeriodEnd: Boolean(subscription?.cancel_at_period_end),
    },
  };
}

module.exports = {
  normalizeOrigin,
  parseAllowedOrigins,
  isAllowedOrigin,
  validateReturnOrigin,
  isSubscriptionActive,
  buildCheckoutSessionParams,
  buildPortalSessionParams,
  buildSubscriptionSyncPayload,
};
