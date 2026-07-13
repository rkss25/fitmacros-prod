import {
  PLAN_VALUES,
  getFeatureDefinition,
  getFeatureLimit,
  getPlanEntitlements,
  isPremiumPlan,
  normalizePlanValue,
} from './features';

export const ENTITLEMENT_SOURCES = {
  DEFAULT: 'default',
  CLIENT_PREVIEW: 'client_preview',
  BACKEND: 'backend',
};

const ACTIVE_BILLING_PROVIDERS = new Set(['paddle', 'revenuecat']);

function normalizeProviderValue(value = '') {
  return String(value || '').trim().toLowerCase();
}

function isActiveBillingProvider(input = {}) {
  const provider = normalizeProviderValue(input.provider || input.billingProvider);
  return ACTIVE_BILLING_PROVIDERS.has(provider);
}

function normalizeSourceValue(source = ENTITLEMENT_SOURCES.DEFAULT) {
  if (source === ENTITLEMENT_SOURCES.BACKEND) {
    return ENTITLEMENT_SOURCES.BACKEND;
  }

  if (source === ENTITLEMENT_SOURCES.CLIENT_PREVIEW) {
    return ENTITLEMENT_SOURCES.CLIENT_PREVIEW;
  }

  return ENTITLEMENT_SOURCES.DEFAULT;
}

function normalizeStatusValue(status = '', plan = PLAN_VALUES.FREE) {
  const normalizedStatus = String(status || '')
    .trim()
    .toLowerCase();

  if (normalizedStatus) {
    return normalizedStatus;
  }

  return isPremiumPlan(plan) ? 'active' : 'free';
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
  const optionNowMs = Number(options.nowMs);
  return Number.isFinite(optionNowMs) && optionNowMs > 0 ? optionNowMs : Date.now();
}

function normalizePastDueGraceDays(value = 14) {
  const parsed = Number.parseInt(String(value ?? ''), 10);

  if (!Number.isFinite(parsed)) {
    return 14;
  }

  return Math.min(Math.max(parsed, 0), 90);
}

function hasActivePeriod(value, nowMs) {
  const millis = timestampToMillis(value);
  return millis > 0 && nowMs <= millis;
}

export function isBackendPremiumEntitlementCurrentlyActive(input = {}, options = {}) {
  if (!isActiveBillingProvider(input)) {
    return false;
  }

  const plan = normalizePlanValue(input.plan);
  const hasPremiumIntent = plan === PLAN_VALUES.PREMIUM || Boolean(input.active);
  const normalizedStatus = String(input.status || (hasPremiumIntent ? 'active' : ''))
    .trim()
    .toLowerCase();

  if (!hasPremiumIntent) {
    return false;
  }

  const nowMs = resolveNowMs(options.nowMs ? options : input);
  const currentPeriodEndMs = timestampToMillis(input.currentPeriodEnd);
  const trialEndsAtMs = timestampToMillis(input.trialEndsAt);

  if (normalizedStatus === 'trialing') {
    const trialAccessEndMs = trialEndsAtMs || currentPeriodEndMs;
    return trialAccessEndMs > 0 && nowMs <= trialAccessEndMs;
  }

  if (normalizedStatus === 'active') {
    return currentPeriodEndMs > 0 && nowMs <= currentPeriodEndMs;
  }

  if (normalizedStatus === 'past_due') {
    if (currentPeriodEndMs <= 0) {
      return false;
    }

    const graceMs = normalizePastDueGraceDays(input.pastDueGraceDays) * 24 * 60 * 60 * 1000;
    return nowMs <= currentPeriodEndMs + graceMs;
  }

  if (Boolean(input.active) && ['canceled', 'cancelled'].includes(normalizedStatus)) {
    return hasActivePeriod(input.currentPeriodEnd, nowMs);
  }

  return false;
}

function normalizeEntitlements(plan, entitlements = {}) {
  const baseEntitlements = getPlanEntitlements(plan);

  return Object.keys(baseEntitlements).reduce((accumulator, featureKey) => {
    accumulator[featureKey] = Boolean(
      entitlements[featureKey] ?? baseEntitlements[featureKey]
    );
    return accumulator;
  }, {});
}

function resolveBackendPlan(input = {}) {
  return isBackendPremiumEntitlementCurrentlyActive(input)
    ? PLAN_VALUES.PREMIUM
    : PLAN_VALUES.FREE;
}

export function normalizeSubscription(input = {}) {
  const plan = normalizePlanValue(input.plan);
  const source = normalizeSourceValue(
    input.source || input.entitlementSource || ENTITLEMENT_SOURCES.DEFAULT
  );
  const isVerified = Boolean(
    input.isVerified || source === ENTITLEMENT_SOURCES.BACKEND
  );
  const entitlements = normalizeEntitlements(plan, input.entitlements || {});

  return {
    plan,
    status: normalizeStatusValue(input.status, plan),
    entitlements,
    lastSyncedAt: input.lastSyncedAt || null,
    billingInterval: input.billingInterval || null,
    currentPeriodEnd: input.currentPeriodEnd || null,
    trialEndsAt: input.trialEndsAt || null,
    accessExpiresAt: input.accessExpiresAt || input.currentPeriodEnd || input.trialEndsAt || null,
    accessStatus: input.accessStatus || input.status || null,
    accessPlan: input.accessPlan || input.plan || null,
    trialUsed: Boolean(input.trialUsed),
    trialEligible: input.trialEligible === true,
    checkoutMode: input.checkoutMode || input.lastCheckoutMode || null,
    nextReconcileAt: input.nextReconcileAt || null,
    reconcileReason: input.reconcileReason || null,
    lastReconciledAt: input.lastReconciledAt || null,
    lastReconcileStatus: input.lastReconcileStatus || null,
    startedAt: input.startedAt || null,
    cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? null,
    paddleCustomerId: input.paddleCustomerId || null,
    paddleSubscriptionId: input.paddleSubscriptionId || null,
    paddlePriceId: input.paddlePriceId || null,
    revenueCatAppUserId: input.revenueCatAppUserId || null,
    revenueCatEventId: input.revenueCatEventId || null,
    revenueCatEventType: input.revenueCatEventType || null,
    revenueCatProductId: input.revenueCatProductId || null,
    revenueCatTransactionId: input.revenueCatTransactionId || null,
    revenueCatStore: input.revenueCatStore || null,
    revenueCatEnvironment: input.revenueCatEnvironment || null,
    lastRevenueCatSyncAt: input.lastRevenueCatSyncAt || null,
    pastDueGraceDays: input.pastDueGraceDays ?? null,
    source,
    isVerified,
    accessMode: isVerified ? 'verified' : 'client_preview',
  };
}

export function buildClientPreviewSubscription(input = {}) {
  return normalizeSubscription({
    ...input,
    source: ENTITLEMENT_SOURCES.CLIENT_PREVIEW,
    isVerified: false,
  });
}

export function buildBackendSubscription(input = {}) {
  const plan = resolveBackendPlan(input);

  return normalizeSubscription({
    ...input,
    plan,
    status: input.status || (plan === PLAN_VALUES.PREMIUM ? 'active' : 'free'),
    source: ENTITLEMENT_SOURCES.BACKEND,
    isVerified: true,
    lastSyncedAt: input.lastSyncedAt || input.updatedAt || null,
  });
}

export function hasFeatureAccess(subscription, featureKey) {
  return Boolean(
    normalizeSubscription(subscription)?.entitlements?.[featureKey]
  );
}

export function getUsageLimit(subscription, featureKey) {
  const normalizedSubscription = normalizeSubscription(subscription);
  return getFeatureLimit(featureKey, normalizedSubscription.plan);
}

export function getFeatureAccessState(subscription, featureKey) {
  const normalizedSubscription = normalizeSubscription(subscription);
  const definition = getFeatureDefinition(featureKey);
  const limit = getFeatureLimit(featureKey, normalizedSubscription.plan);
  const allowed = Boolean(normalizedSubscription.entitlements?.[featureKey]);

  return {
    featureKey,
    allowed,
    limit,
    plan: normalizedSubscription.plan,
    requiredPlan: definition.requiredPlan,
    title: definition.title,
    shortLabel: definition.shortLabel,
    description: definition.description,
    source: normalizedSubscription.source,
    isVerified: normalizedSubscription.isVerified,
    accessMode: normalizedSubscription.accessMode,
    billingInterval: normalizedSubscription.billingInterval,
    currentPeriodEnd: normalizedSubscription.currentPeriodEnd,
    trialEndsAt: normalizedSubscription.trialEndsAt,
    accessExpiresAt: normalizedSubscription.accessExpiresAt,
    accessStatus: normalizedSubscription.accessStatus,
    accessPlan: normalizedSubscription.accessPlan,
    trialUsed: normalizedSubscription.trialUsed,
    trialEligible: normalizedSubscription.trialEligible,
    checkoutMode: normalizedSubscription.checkoutMode,
    nextReconcileAt: normalizedSubscription.nextReconcileAt,
    reconcileReason: normalizedSubscription.reconcileReason,
    lastReconciledAt: normalizedSubscription.lastReconciledAt,
    lastReconcileStatus: normalizedSubscription.lastReconcileStatus,
    startedAt: normalizedSubscription.startedAt,
    cancelAtPeriodEnd: normalizedSubscription.cancelAtPeriodEnd,
    lastSyncedAt: normalizedSubscription.lastSyncedAt,
    paddleSubscriptionId: normalizedSubscription.paddleSubscriptionId,
    paddleCustomerId: normalizedSubscription.paddleCustomerId,
    revenueCatAppUserId: normalizedSubscription.revenueCatAppUserId,
    revenueCatEventId: normalizedSubscription.revenueCatEventId,
    revenueCatEventType: normalizedSubscription.revenueCatEventType,
    revenueCatProductId: normalizedSubscription.revenueCatProductId,
    revenueCatTransactionId: normalizedSubscription.revenueCatTransactionId,
    revenueCatStore: normalizedSubscription.revenueCatStore,
    revenueCatEnvironment: normalizedSubscription.revenueCatEnvironment,
    lastRevenueCatSyncAt: normalizedSubscription.lastRevenueCatSyncAt,
  };
}

export function getUsageAllowance(subscription, featureKey, currentUsage = 0) {
  const access = getFeatureAccessState(subscription, featureKey);
  const safeCurrentUsage = Math.max(Number(currentUsage || 0), 0);
  const hasFiniteLimit = Number.isFinite(access.limit);
  const remaining = hasFiniteLimit
    ? Math.max(access.limit - safeCurrentUsage, 0)
    : Infinity;

  return {
    ...access,
    currentUsage: safeCurrentUsage,
    remaining,
    hasCapacity:
      access.allowed || !hasFiniteLimit || safeCurrentUsage < access.limit,
  };
}

function getPremiumPresentationLabel(status = '') {
  const normalizedStatus = String(status || '').trim().toLowerCase();

  if (normalizedStatus === 'trialing') {
    return 'Premium trial active';
  }

  if (normalizedStatus === 'past_due' || normalizedStatus === 'unpaid') {
    return 'Premium billing needs attention';
  }

  if (normalizedStatus === 'canceled' || normalizedStatus === 'cancelled') {
    return 'Premium ending soon';
  }

  if (normalizedStatus === 'incomplete' || normalizedStatus === 'incomplete_expired') {
    return 'Premium setup incomplete';
  }

  return 'Premium active';
}

export function getPlanPresentation(subscription = {}) {
  const normalizedSubscription = normalizeSubscription(subscription);
  const isPremium = normalizedSubscription.plan === PLAN_VALUES.PREMIUM;

  return {
    plan: normalizedSubscription.plan,
    status: normalizedSubscription.status,
    isPremium,
    label: isPremium
      ? getPremiumPresentationLabel(normalizedSubscription.status)
      : 'Free plan',
    source: normalizedSubscription.source,
    isVerified: normalizedSubscription.isVerified,
    accessMode: normalizedSubscription.accessMode,
    billingInterval: normalizedSubscription.billingInterval,
    currentPeriodEnd: normalizedSubscription.currentPeriodEnd,
    trialEndsAt: normalizedSubscription.trialEndsAt,
    accessExpiresAt: normalizedSubscription.accessExpiresAt,
    accessStatus: normalizedSubscription.accessStatus,
    accessPlan: normalizedSubscription.accessPlan,
    trialUsed: normalizedSubscription.trialUsed,
    trialEligible: normalizedSubscription.trialEligible,
    checkoutMode: normalizedSubscription.checkoutMode,
    nextReconcileAt: normalizedSubscription.nextReconcileAt,
    reconcileReason: normalizedSubscription.reconcileReason,
    lastReconciledAt: normalizedSubscription.lastReconciledAt,
    lastReconcileStatus: normalizedSubscription.lastReconcileStatus,
    startedAt: normalizedSubscription.startedAt,
    cancelAtPeriodEnd: normalizedSubscription.cancelAtPeriodEnd,
    lastSyncedAt: normalizedSubscription.lastSyncedAt,
    paddleSubscriptionId: normalizedSubscription.paddleSubscriptionId,
    paddleCustomerId: normalizedSubscription.paddleCustomerId,
    revenueCatAppUserId: normalizedSubscription.revenueCatAppUserId,
    revenueCatEventId: normalizedSubscription.revenueCatEventId,
    revenueCatEventType: normalizedSubscription.revenueCatEventType,
    revenueCatProductId: normalizedSubscription.revenueCatProductId,
    revenueCatTransactionId: normalizedSubscription.revenueCatTransactionId,
    revenueCatStore: normalizedSubscription.revenueCatStore,
    revenueCatEnvironment: normalizedSubscription.revenueCatEnvironment,
    lastRevenueCatSyncAt: normalizedSubscription.lastRevenueCatSyncAt,
  };
}

// FILE: /src/domain/subscription.js
