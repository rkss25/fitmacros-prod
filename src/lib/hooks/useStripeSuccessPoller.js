import { useEffect, useMemo, useRef, useState } from 'react';

import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import { trackEvent } from '../observability/analytics';
import { analyticsEvents } from '../observability/eventCatalog';

const POLL_DELAY_MS = 2500;
const MAX_ATTEMPTS = 12;
const STRIPE_CHECKOUT_SUCCESS = 'checkout-success';
const STRIPE_CHECKOUT_CANCELLED = 'checkout-cancelled';

function getStripeReturnState(search) {
  return new URLSearchParams(search || '').get('stripe') || '';
}

function removeStripeReturnParam(syncBrowserLocation) {
  if (typeof window === 'undefined' || typeof syncBrowserLocation !== 'function') {
    return;
  }

  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.delete('stripe');
  syncBrowserLocation(`${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`, {
    replace: true,
  });
}

function notifyBillingStatus(showFeedbackToast, toast) {
  if (typeof showFeedbackToast !== 'function' || !toast) {
    return;
  }

  showFeedbackToast(toast);
}

export default function useStripeSuccessPoller({
  authReady,
  search,
  userId,
  refreshBillingSnapshot,
  syncBrowserLocation,
  showFeedbackToast,
}) {
  const [premiumUpgradeStatus, setPremiumUpgradeStatus] = useState('idle');
  const timeoutRef = useRef(null);
  const handledCancelledSearchRef = useRef('');

  const stripeReturnState = useMemo(() => getStripeReturnState(search), [search]);
  const stripeCheckoutSuccess = stripeReturnState === STRIPE_CHECKOUT_SUCCESS;
  const stripeCheckoutCancelled = stripeReturnState === STRIPE_CHECKOUT_CANCELLED;

  useEffect(() => {
    if (!stripeCheckoutCancelled) {
      handledCancelledSearchRef.current = '';
      return undefined;
    }

    if (handledCancelledSearchRef.current === search) {
      return undefined;
    }

    handledCancelledSearchRef.current = search;
    setPremiumUpgradeStatus('cancelled');
    notifyBillingStatus(showFeedbackToast, feedbackToastMaster.checkoutCancelled);
    removeStripeReturnParam(syncBrowserLocation);

    return undefined;
  }, [search, showFeedbackToast, stripeCheckoutCancelled, syncBrowserLocation]);

  useEffect(() => {
    if (!stripeCheckoutSuccess || !authReady || !userId) {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      if (!stripeCheckoutCancelled) {
        setPremiumUpgradeStatus('idle');
      }
      return undefined;
    }

    let disposed = false;
    let attempts = 0;

    setPremiumUpgradeStatus('polling');
    notifyBillingStatus(showFeedbackToast, feedbackToastMaster.premiumUpgradeSyncing);

    async function verifyPremiumUpgrade() {
      attempts += 1;

      try {
        const nextSubscription = await refreshBillingSnapshot(userId);

        if (disposed) {
          return;
        }

        if (nextSubscription?.plan === 'premium') {
          setPremiumUpgradeStatus('success');
          notifyBillingStatus(showFeedbackToast, feedbackToastMaster.premiumUpgradeActivated);

          trackEvent(analyticsEvents.purchaseCompleted, {
            source: 'stripe_checkout',
            plan: 'premium',
          });

          removeStripeReturnParam(syncBrowserLocation);
          return;
        }

        if (attempts >= MAX_ATTEMPTS) {
          setPremiumUpgradeStatus('timeout');
          notifyBillingStatus(showFeedbackToast, feedbackToastMaster.premiumUpgradeDelayed);
          removeStripeReturnParam(syncBrowserLocation);
          return;
        }

        timeoutRef.current = window.setTimeout(() => {
          void verifyPremiumUpgrade();
        }, POLL_DELAY_MS);
      } catch {
        if (!disposed) {
          setPremiumUpgradeStatus('error');
          notifyBillingStatus(showFeedbackToast, feedbackToastMaster.premiumUpgradeVerifyFailed);
          removeStripeReturnParam(syncBrowserLocation);
        }
      }
    }

    void verifyPremiumUpgrade();

    return () => {
      disposed = true;

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [
    authReady,
    showFeedbackToast,
    stripeCheckoutCancelled,
    stripeCheckoutSuccess,
    userId,
    refreshBillingSnapshot,
    syncBrowserLocation,
  ]);

  return premiumUpgradeStatus;
}
