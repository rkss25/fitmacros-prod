'use strict';

const BILLING_PROVIDERS = Object.freeze(['paddle', 'revenuecat']);
const BILLING_EVENT_CLOCK_FIELDS = Object.freeze({
  paddle: Object.freeze({ eventAt: 'lastPaddleEventAtMs', eventId: 'lastPaddleEventId', snapshotAt: 'lastPaddleSnapshotStartedAtMs' }),
  revenuecat: Object.freeze({ eventAt: 'lastRevenueCatEventAtMs', eventId: 'lastRevenueCatEventId', snapshotAt: 'lastRevenueCatSnapshotStartedAtMs' }),
});

function normalizeBillingProvider(value = '') {
  const provider = String(value || '').trim().toLowerCase();
  return BILLING_PROVIDERS.includes(provider) ? provider : '';
}

function resolveBillingStateProvider(data = {}) {
  return normalizeBillingProvider(data?.provider || data?.billingProvider);
}

function timestampMillis(value) {
  if (value?.toMillis && typeof value.toMillis === 'function') return Number(value.toMillis()) || 0;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') return Date.parse(value) || 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  return 0;
}

function readProviderWebhookEvent(provider, rawEvent = {}) {
  const name = normalizeBillingProvider(provider);
  const id = String(name === 'paddle' ? (rawEvent.event_id || rawEvent.id || '') : (rawEvent.id || '')).trim();
  const occurredAtMs = name === 'paddle'
    ? timestampMillis(rawEvent.occurred_at)
    : timestampMillis(rawEvent.event_timestamp_ms);
  return { id, occurredAtMs };
}

function checkBillingStateMutation({
  provider,
  currentEntitlement = {},
  currentSubscription = {},
  existingActive = false,
  incomingActive = false,
  event = null,
  snapshotStartedAtMs = 0,
  nowMs = Date.now(),
} = {}) {
  const name = normalizeBillingProvider(provider);
  if (!name) return { accepted: false, reason: 'invalid_provider' };
  const clock = BILLING_EVENT_CLOCK_FIELDS[name];
  const existingProvider = resolveBillingStateProvider(currentEntitlement) || resolveBillingStateProvider(currentSubscription);
  const isOtherProvider = Boolean(existingProvider && existingProvider !== name);

  // A free/unfinished event from one provider cannot replace a different provider's state.
  if (isOtherProvider && !incomingActive) return { accepted: false, reason: 'other_provider_state' };
  // Scheduled Paddle lookups must not displace an active native entitlement.
  if (isOtherProvider && existingActive && !event) return { accepted: false, reason: 'active_other_provider' };

  const lastProviderEvent = Number(currentSubscription[clock.eventAt]) || 0;
  const legacyProviderTimestamp = name === 'paddle'
    ? timestampMillis(currentSubscription.lastPaddleSyncAt)
    : timestampMillis(currentSubscription.lastRevenueCatSyncAt);
  const eventFloor = lastProviderEvent > 0 ? lastProviderEvent : legacyProviderTimestamp;
  const lastSnapshot = Number(currentSubscription[clock.snapshotAt]) || 0;
  const lastAccepted = Number(currentSubscription.lastAcceptedBillingEventAtMs) || 0;

  if (event) {
    const id = String(event.id || '').trim();
    const atMs = Number(event.occurredAtMs);
    if (!id || !Number.isSafeInteger(atMs) || atMs <= 0 || atMs > nowMs + 300000) {
      return { accepted: false, reason: 'invalid_event_order_data' };
    }
    if (atMs <= eventFloor || atMs <= lastSnapshot || atMs <= lastAccepted) {
      const wasApplied = atMs === lastProviderEvent && id === String(currentSubscription[clock.eventId] || '');
      return { accepted: false, reason: wasApplied ? 'already_applied_event' : 'stale_or_duplicate_event' };
    }
    return {
      accepted: true,
      metadata: {
        [clock.eventAt]: atMs,
        [clock.eventId]: id,
        lastAcceptedBillingEventAtMs: atMs,
      },
    };
  }

  const atMs = Number(snapshotStartedAtMs);
  if (!Number.isSafeInteger(atMs) || atMs <= 0 || atMs > nowMs + 300000) {
    return { accepted: false, reason: 'invalid_snapshot_order_data' };
  }
  if (atMs <= lastProviderEvent || atMs <= lastSnapshot || atMs <= lastAccepted) {
    return { accepted: false, reason: 'stale_snapshot' };
  }
  return {
    accepted: true,
    metadata: { [clock.snapshotAt]: atMs },
  };
}

function isAllowedRevenueCatEnvironment(value, configured = '') {
  const allowed = String(configured || '').split(',').map((part) => part.trim().toUpperCase()).filter(Boolean);
  const normalized = String(value || '').trim().toUpperCase();
  return Boolean(normalized && (normalized === 'PRODUCTION' || normalized === 'SANDBOX') && allowed.includes(normalized));
}

function getPremiumReconciliationPolicy(data = {}) {
  const provider = resolveBillingStateProvider(data);
  return provider === 'revenuecat'
    ? { provider, shouldSchedulePaddle: false, reason: 'revenuecat_webhook_authoritative' }
    : { provider: provider || 'paddle', shouldSchedulePaddle: true, reason: '' };
}

module.exports = {
  checkBillingStateMutation,
  getPremiumReconciliationPolicy,
  isAllowedRevenueCatEnvironment,
  normalizeBillingProvider,
  readProviderWebhookEvent,
  resolveBillingStateProvider,
};
