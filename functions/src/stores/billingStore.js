import { create } from 'zustand';
import { reportError as reportBillingBridgeError } from '../lib/observability/errorReporter';
import { onStoreEvent, storeEvents } from '../lib/stores/storeEvents';
import { createBillingActions } from './billingStore.actions';
import { buildBillingState, initialSubscription } from './billingStore.helpers';

export const useBillingStore = create((set, get) => ({
  ...buildBillingState(initialSubscription, {
    billingLoading: false,
    billingReady: true,
    billingError: '',
    billingStatusNotice: '',
    billingConnectionState: 'idle',
    billingUnsubscribe: null,
  }),
  ...createBillingActions(set, get),
}));

// Subscribe to auth events for billing lifecycle coordination.
// This replaces the previous direct import of billingStore inside authStore.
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
