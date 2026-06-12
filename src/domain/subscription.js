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

const ACTIVE_BILLING_PROVIDER = 'paddle';

function normalizeProviderValue(value = '') {
  return String(value || '').trim().toLowerCase();
}

function isActiveBillingProvider(input = {}) {
  const provider = normalizeProviderValue(input.provider || input.billingProvider);
  return provider === ACTIVE_BILLING_PROVIDER;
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
  if (!isActiveBillingProvider(input)) {
    return PLAN_VALUES.FREE;
  }

  if (input.plan) {
    return normalizePlanValue(input.plan);
  }

  if (input.active) {
    return PLAN_VALUES.PREMIUM;
  }

  const normalizedStatus = String(input.status || '')
    .trim()
    .toLowerCase();

  return ['active', 'trialing', 'past_due'].includes(normalizedStatus)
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
    startedAt: input.startedAt || null,
    cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? null,
    paddleCustomerId: input.paddleCustomerId || null,
    paddleSubscriptionId: input.paddleSubscriptionId || null,
    paddlePriceId: input.paddlePriceId || null,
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
    startedAt: normalizedSubscription.startedAt,
    cancelAtPeriodEnd: normalizedSubscription.cancelAtPeriodEnd,
    lastSyncedAt: normalizedSubscription.lastSyncedAt,
    paddleSubscriptionId: normalizedSubscription.paddleSubscriptionId,
    paddleCustomerId: normalizedSubscription.paddleCustomerId,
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
    startedAt: normalizedSubscription.startedAt,
    cancelAtPeriodEnd: normalizedSubscription.cancelAtPeriodEnd,
    lastSyncedAt: normalizedSubscription.lastSyncedAt,
    paddleSubscriptionId: normalizedSubscription.paddleSubscriptionId,
    paddleCustomerId: normalizedSubscription.paddleCustomerId,
  };
}

// FILE: /src/domain/subscription.js
