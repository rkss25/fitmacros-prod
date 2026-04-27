import {
  buildBackendSubscription,
  buildClientPreviewSubscription,
  normalizeSubscription,
} from '../domain/subscription';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';

export const initialSubscription = normalizeSubscription();

export function buildBillingState(subscription, overrides = {}) {
  const normalized = normalizeSubscription(subscription);

  return {
    subscription: normalized,
    subscriptionStatus: normalized.status,
    plan: normalized.plan,
    entitlements: normalized.entitlements,
    entitlementSource: normalized.source,
    billingVerified: normalized.isVerified,
    accessMode: normalized.accessMode,
    lastSyncedAt: normalized.lastSyncedAt,
    ...overrides,
  };
}

export function buildObservedSubscription(entitlement) {
  return entitlement
    ? buildBackendSubscription(entitlement)
    : initialSubscription;
}

export function buildPreviewSubscription(payload) {
  return buildClientPreviewSubscription(payload);
}

export function trackSubscriptionChange(subscription) {
  trackEvent(analyticsEvents.premiumStateChanged, {
    plan: subscription.plan,
    status: subscription.status,
    source: subscription.source,
    isVerified: subscription.isVerified,
  });
}
