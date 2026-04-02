import { create } from 'zustand';
import {
  buildBackendSubscription,
  buildClientPreviewSubscription,
  getFeatureAccessState,
  getPlanPresentation,
  getUsageAllowance,
  getUsageLimit,
  hasFeatureAccess,
  normalizeSubscription,
} from '../domain/subscription';
import {
  getPremiumEntitlement,
  observePremiumEntitlement,
} from '../lib/firebase/billingRepo';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';

const initialSubscription = normalizeSubscription();

function buildBillingState(subscription, overrides = {}) {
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

function trackSubscriptionChange(subscription) {
  trackEvent(analyticsEvents.premiumStateChanged, {
    plan: subscription.plan,
    status: subscription.status,
    source: subscription.source,
    isVerified: subscription.isVerified,
  });
}

export const useBillingStore = create((set, get) => ({
  ...buildBillingState(initialSubscription, {
    billingLoading: false,
    billingReady: true,
    billingError: '',
    billingStatusNotice: '',
    billingConnectionState: 'idle',
    billingUnsubscribe: null,
  }),

  setSubscription: (payload) => {
    const normalized = normalizeSubscription(payload);

    safeSetStoreState(
      set,
      buildBillingState(normalized, {
        billingReady: true,
        billingLoading: false,
        billingError: '',
        billingStatusNotice: '',
        billingConnectionState: get().billingConnectionState === 'degraded' ? 'connected' : get().billingConnectionState,
        billingUnsubscribe: get().billingUnsubscribe,
      }),
      {
        storeName: 'billingStore',
        actionName: 'set_subscription',
      }
    );

    trackSubscriptionChange(normalized);
    return normalized;
  },

  setPreviewSubscription: (payload) => {
    const normalized = buildClientPreviewSubscription(payload);

    safeSetStoreState(
      set,
      buildBillingState(normalized, {
        billingReady: true,
        billingLoading: false,
        billingError: '',
        billingStatusNotice: '',
        billingConnectionState: get().billingConnectionState === 'degraded' ? 'connected' : get().billingConnectionState,
        billingUnsubscribe: get().billingUnsubscribe,
      }),
      {
        storeName: 'billingStore',
        actionName: 'set_preview_subscription',
      }
    );

    trackSubscriptionChange(normalized);
    return normalized;
  },

  setBillingLoading: (billingLoading = true) => {
    safeSetStoreState(
      set,
      {
        billingLoading,
        billingReady: billingLoading ? false : get().billingReady,
      },
      {
        storeName: 'billingStore',
        actionName: 'set_billing_loading',
      }
    );
  },

  startBillingListener: (uid) => {
    if (!uid) {
      get().stopBillingListener();
      return () => {};
    }

    const existingUnsubscribe = get().billingUnsubscribe;

    if (typeof existingUnsubscribe === 'function') {
      existingUnsubscribe();
    }

    safeSetStoreState(
      set,
      {
        billingLoading: true,
        billingReady: false,
        billingError: '',
        billingStatusNotice: '',
        billingConnectionState: 'connecting',
        billingUnsubscribe: null,
      },
      {
        storeName: 'billingStore',
        actionName: 'start_billing_listener',
      }
    );

    const unsubscribe = observePremiumEntitlement(
      uid,
      (entitlement) => {
        const nextSubscription = entitlement
          ? buildBackendSubscription(entitlement)
          : initialSubscription;

        safeSetStoreState(
          set,
          buildBillingState(nextSubscription, {
            billingLoading: false,
            billingReady: true,
            billingError: '',
            billingStatusNotice: '',
            billingConnectionState: 'connected',
            billingUnsubscribe: get().billingUnsubscribe,
          }),
          {
            storeName: 'billingStore',
            actionName: 'billing_listener_snapshot',
          }
        );

        trackSubscriptionChange(nextSubscription);
      },
      (error) => {
        reportError(error, {
          area: 'billing',
          action: 'observe_premium_entitlement',
        });

        const previousSubscription = get().subscription;
        const statusNotice = getUserFacingNetworkMessage(
          error,
          'Your subscription status could not be verified right now. Please check your connection.'
        );

        safeSetStoreState(
          set,
          buildBillingState(previousSubscription, {
            billingLoading: false,
            billingReady: true,
            billingError: statusNotice,
            billingStatusNotice: statusNotice,
            billingConnectionState: 'degraded',
            billingUnsubscribe: get().billingUnsubscribe,
          }),
          {
            storeName: 'billingStore',
            actionName: 'billing_listener_failure',
          }
        );
      }
    );

    safeSetStoreState(
      set,
      {
        billingUnsubscribe: unsubscribe,
      },
      {
        storeName: 'billingStore',
        actionName: 'store_billing_unsubscribe',
      }
    );

    return unsubscribe;
  },

  refreshBillingSnapshot: async (uid) => {
    if (!uid) {
      return get().subscription;
    }

    try {
      const entitlement = await getPremiumEntitlement(uid);
      const nextSubscription = entitlement
        ? buildBackendSubscription(entitlement)
        : initialSubscription;

      safeSetStoreState(
        set,
        buildBillingState(nextSubscription, {
          billingLoading: false,
          billingReady: true,
          billingError: '',
          billingStatusNotice: '',
          billingConnectionState: 'connected',
          billingUnsubscribe: get().billingUnsubscribe,
        }),
        {
          storeName: 'billingStore',
          actionName: 'refresh_billing_snapshot',
        }
      );

      trackSubscriptionChange(nextSubscription);
      return nextSubscription;
    } catch (error) {
      reportError(error, {
        area: 'billing',
        action: 'refresh_billing_snapshot',
      });

      safeSetStoreState(
        set,
        {
          billingError: getUserFacingNetworkMessage(
            error,
            'Unable to verify premium access right now.'
          ),
          billingReady: true,
          billingLoading: false,
        },
        {
          storeName: 'billingStore',
          actionName: 'refresh_billing_snapshot_failure',
        }
      );

      return get().subscription;
    }
  },

  stopBillingListener: () => {
    const unsubscribe = get().billingUnsubscribe;

    if (typeof unsubscribe === 'function') {
      unsubscribe();
    }

    safeSetStoreState(
      set,
      buildBillingState(initialSubscription, {
        billingLoading: false,
        billingReady: true,
        billingError: '',
        billingStatusNotice: '',
        billingConnectionState: 'idle',
        billingUnsubscribe: null,
      }),
      {
        storeName: 'billingStore',
        actionName: 'stop_billing_listener',
      }
    );
  },

  getFeatureAccess: (featureKey) => {
    const state = get();
    return getFeatureAccessState(state.subscription, featureKey);
  },

  canAccessFeature: (featureKey) => {
    const state = get();
    return getFeatureAccessState(state.subscription, featureKey).allowed;
  },

  hasAccess: (featureKey) => {
    const state = get();
    return hasFeatureAccess(state.subscription, featureKey);
  },

  getLimit: (featureKey) => {
    const state = get();
    return getUsageLimit(state.subscription, featureKey);
  },

  getUsageState: (featureKey, currentUsage = 0) => {
    const state = get();
    return getUsageAllowance(state.subscription, featureKey, currentUsage);
  },

  getPlanSummary: () => {
    const state = get();
    return getPlanPresentation(state.subscription);
  },

  trackPremiumGateView: (featureKey, source = 'unknown') => {
    trackEvent(analyticsEvents.premiumGateViewed, {
      featureKey,
      source,
      plan: get().plan,
    });
  },

  trackPremiumUpgradeClick: (featureKey, source = 'unknown') => {
    trackEvent(analyticsEvents.premiumUpgradeClicked, {
      featureKey,
      source,
      plan: get().plan,
    });
  },

  dismissBillingStatusNotice: () => {
    safeSetStoreState(
      set,
      {
        billingStatusNotice: '',
      },
      {
        storeName: 'billingStore',
        actionName: 'dismiss_billing_status_notice',
      }
    );
  },

  resetBilling: () => {
    get().stopBillingListener();
  },
}));

// Subscribe to auth events for billing lifecycle coordination.
// This replaces the previous direct import of billingStore inside authStore.
import { onStoreEvent, storeEvents } from '../lib/stores/storeEvents';
import { reportError as reportBillingBridgeError } from '../lib/observability/errorReporter';

onStoreEvent(storeEvents.authUserChanged, ({ uid }) => {
  try {
    if (uid) {
      useBillingStore.getState().startBillingListener(uid);
    } else {
      useBillingStore.getState().stopBillingListener();
    }
  } catch (error) {
    reportBillingBridgeError(error, {
      area: 'billing',
      action: 'sync_billing_listener_with_auth_event',
    });
  }
});

onStoreEvent(storeEvents.authLogoutStarted, () => {
  try {
    useBillingStore.getState().stopBillingListener();
  } catch (error) {
    reportBillingBridgeError(error, {
      area: 'billing',
      action: 'stop_billing_listener_on_logout_event',
    });
  }
});
