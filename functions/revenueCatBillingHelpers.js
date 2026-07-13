const REVENUECAT_PROVIDER = 'revenuecat';
const DEFAULT_REVENUECAT_ENTITLEMENT_ID = 'premium';

const ACTIVE_REVENUECAT_EVENT_TYPES = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'UNCANCELLATION',
  'NON_RENEWING_PURCHASE',
  'PRODUCT_CHANGE',
  'PURCHASE_REDEEMED',
]);

const NON_PREMIUM_REVENUECAT_EVENT_TYPES = new Set([
  'EXPIRATION',
  'TRANSFER',
]);

function normalizeRevenueCatWebhookAuthorization(value = '') {
  return String(value || '').trim();
}

function verifyRevenueCatWebhookAuthorization({ authorizationHeader = '', expectedAuthorization = '' } = {}) {
  const expected = normalizeRevenueCatWebhookAuthorization(expectedAuthorization);
  const received = normalizeRevenueCatWebhookAuthorization(authorizationHeader);

  if (!expected) {
    return false;
  }

  return received === expected;
}

function normalizeRevenueCatEventType(value = '') {
  return String(value || '').trim().toUpperCase();
}

function normalizeRevenueCatEnvironment(value = '') {
  const normalized = String(value || '').trim().toUpperCase();
  return normalized === 'PRODUCTION' ? 'production' : normalized === 'SANDBOX' ? 'sandbox' : '';
}

function timestampFromRevenueCatMillis(value) {
  const millis = Number(value || 0);
  if (!Number.isFinite(millis) || millis <= 0) {
    return null;
  }

  return new Date(millis);
}

function resolveRevenueCatAppUserId(event = {}) {
  const candidates = [
    event.app_user_id,
    event.appUserId,
    event.original_app_user_id,
    ...(Array.isArray(event.aliases) ? event.aliases : []),
  ];

  return String(candidates.find((value) => {
    const candidate = String(value || '').trim();
    return candidate && !candidate.startsWith('$RCAnonymousID:');
  }) || '').trim();
}

function eventHasRevenueCatEntitlement(event = {}, entitlementId = DEFAULT_REVENUECAT_ENTITLEMENT_ID) {
  const safeEntitlementId = String(entitlementId || DEFAULT_REVENUECAT_ENTITLEMENT_ID).trim();
  const entitlementIds = Array.isArray(event.entitlement_ids)
    ? event.entitlement_ids
    : Array.isArray(event.entitlementIds)
      ? event.entitlementIds
      : [];

  return String(event.entitlement_id || '').trim() === safeEntitlementId
    || entitlementIds.map((value) => String(value || '').trim()).includes(safeEntitlementId);
}

function resolveRevenueCatBillingInterval(event = {}) {
  const productId = String(event.product_id || event.productId || '').trim().toLowerCase();
  const periodType = String(event.period_type || event.periodType || '').trim().toLowerCase();

  if (/annual|year|yearly|_annual|annual_/.test(productId) || periodType === 'annual') {
    return 'annual';
  }

  return 'monthly';
}

function resolveRevenueCatAccessStatus(eventType = '', active = false) {
  const type = normalizeRevenueCatEventType(eventType);

  if (type === 'BILLING_ISSUE') return active ? 'past_due' : 'past_due_expired';
  if (type === 'CANCELLATION') return active ? 'canceled' : 'canceled_expired';
  if (type === 'SUBSCRIPTION_PAUSED') return active ? 'paused_pending' : 'paused';
  if (type === 'EXPIRATION') return 'expired';
  if (type === 'TRANSFER') return 'transferred';
  if (type === 'UNCANCELLATION') return 'active';

  return active ? 'active' : 'inactive';
}

function buildRevenueCatSubscriptionSyncPayload(event = {}, premiumEntitlements = {}, freeEntitlements = {}, options = {}) {
  const entitlementId = String(options.entitlementId || DEFAULT_REVENUECAT_ENTITLEMENT_ID).trim();
  const type = normalizeRevenueCatEventType(event.type);
  const hasEntitlement = eventHasRevenueCatEntitlement(event, entitlementId);
  const expirationAt = timestampFromRevenueCatMillis(event.expiration_at_ms || event.expirationAtMs);
  const purchasedAt = timestampFromRevenueCatMillis(event.purchased_at_ms || event.purchasedAtMs);
  const eventAt = timestampFromRevenueCatMillis(event.event_timestamp_ms || event.eventTimestampMs) || new Date();
  const nowMs = Number(options.nowMs || Date.now());
  const hasActiveExpiration = expirationAt instanceof Date && expirationAt.getTime() > nowMs;
  const active = Boolean(
    hasEntitlement &&
      !NON_PREMIUM_REVENUECAT_EVENT_TYPES.has(type) &&
      (
        ACTIVE_REVENUECAT_EVENT_TYPES.has(type)
          ? (expirationAt ? hasActiveExpiration : true)
          : ['BILLING_ISSUE', 'CANCELLATION', 'SUBSCRIPTION_PAUSED'].includes(type)
            ? hasActiveExpiration
            : false
      )
  );
  const accessStatus = resolveRevenueCatAccessStatus(type, active);
  const billingInterval = resolveRevenueCatBillingInterval(event);
  const appUserId = resolveRevenueCatAppUserId(event);
  const environment = normalizeRevenueCatEnvironment(event.environment);
  const trialUsed = String(event.period_type || event.periodType || '').trim().toUpperCase() === 'TRIAL';

  return {
    uid: appUserId,
    eventId: String(event.id || '').trim(),
    eventType: type,
    entitlementId,
    entitlementMatched: hasEntitlement,
    entitlement: {
      active,
      plan: active ? 'premium' : 'free',
      status: accessStatus,
      source: 'backend',
      provider: REVENUECAT_PROVIDER,
      billingProvider: REVENUECAT_PROVIDER,
      revenueCatAppUserId: appUserId,
      revenueCatOriginalAppUserId: String(event.original_app_user_id || '').trim() || null,
      revenueCatEventId: String(event.id || '').trim(),
      revenueCatEventType: type,
      revenueCatEnvironment: environment || null,
      revenueCatStore: String(event.store || '').trim() || null,
      revenueCatProductId: String(event.product_id || '').trim() || null,
      revenueCatTransactionId: String(event.transaction_id || '').trim() || null,
      revenueCatOriginalTransactionId: String(event.original_transaction_id || '').trim() || null,
      billingInterval,
      currentPeriodEnd: expirationAt,
      accessExpiresAt: expirationAt,
      startedAt: purchasedAt,
      trialEndsAt: trialUsed ? expirationAt : null,
      trialUsed,
      trialEligible: !trialUsed,
      accessPlan: active ? 'premium' : 'free',
      accessStatus,
      entitlements: active ? premiumEntitlements : freeEntitlements,
      accessDecisionSource: 'revenuecat_webhook',
      lastRevenueCatSyncAt: eventAt,
    },
    subscriptionState: {
      plan: active ? 'premium' : 'free',
      status: accessStatus,
      provider: REVENUECAT_PROVIDER,
      billingProvider: REVENUECAT_PROVIDER,
      revenueCatAppUserId: appUserId,
      revenueCatOriginalAppUserId: String(event.original_app_user_id || '').trim() || null,
      revenueCatEventId: String(event.id || '').trim(),
      revenueCatEventType: type,
      revenueCatEnvironment: environment || null,
      revenueCatStore: String(event.store || '').trim() || null,
      revenueCatProductId: String(event.product_id || '').trim() || null,
      revenueCatTransactionId: String(event.transaction_id || '').trim() || null,
      revenueCatOriginalTransactionId: String(event.original_transaction_id || '').trim() || null,
      billingInterval,
      currentPeriodEnd: expirationAt,
      accessExpiresAt: expirationAt,
      startedAt: purchasedAt,
      trialEndsAt: trialUsed ? expirationAt : null,
      trialUsed,
      trialEligible: !trialUsed,
      accessPlan: active ? 'premium' : 'free',
      accessStatus,
      billingSyncStatus: 'revenuecat_webhook_synced',
      lastRevenueCatSyncAt: eventAt,
    },
  };
}

module.exports = {
  DEFAULT_REVENUECAT_ENTITLEMENT_ID,
  REVENUECAT_PROVIDER,
  buildRevenueCatSubscriptionSyncPayload,
  eventHasRevenueCatEntitlement,
  normalizeRevenueCatEventType,
  normalizeRevenueCatWebhookAuthorization,
  resolveRevenueCatAppUserId,
  verifyRevenueCatWebhookAuthorization,
};
