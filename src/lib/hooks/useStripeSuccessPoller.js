import { useEffect, useMemo, useRef, useState } from 'react';

import { trackEvent } from '../observability/analytics';
import { analyticsEvents } from '../observability/eventCatalog';

const POLL_DELAY_MS = 2500;
const MAX_ATTEMPTS = 12;

export default function useStripeSuccessPoller({
  authReady,
  search,
  userId,
  refreshBillingSnapshot,
  syncBrowserLocation,
}) {
  const [premiumUpgradeStatus, setPremiumUpgradeStatus] = useState('idle');
  const timeoutRef = useRef(null);

  const stripeCheckoutSuccess = useMemo(() => {
    return new URLSearchParams(search).get('stripe') === 'checkout-success';
  }, [search]);

  useEffect(() => {
    if (!stripeCheckoutSuccess || !authReady || !userId) {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setPremiumUpgradeStatus('idle');
      return undefined;
    }

    let disposed = false;
    let attempts = 0;

    setPremiumUpgradeStatus('polling');

    async function verifyPremiumUpgrade() {
      attempts += 1;

      try {
        const nextSubscription = await refreshBillingSnapshot(userId);

        if (disposed) {
          return;
        }

        if (nextSubscription?.plan === 'premium') {
          setPremiumUpgradeStatus('success');

          trackEvent(analyticsEvents.purchaseCompleted, {
            source: 'stripe_checkout',
            plan: 'premium',
          });

          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.delete('stripe');
          syncBrowserLocation(
            `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`,
            { replace: true }
          );
          return;
        }

        if (attempts >= MAX_ATTEMPTS) {
          setPremiumUpgradeStatus('timeout');
          return;
        }

        timeoutRef.current = window.setTimeout(() => {
          void verifyPremiumUpgrade();
        }, POLL_DELAY_MS);
      } catch (_error) {
        if (!disposed) {
          setPremiumUpgradeStatus('error');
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
    stripeCheckoutSuccess,
    userId,
    refreshBillingSnapshot,
    syncBrowserLocation,
  ]);

  return premiumUpgradeStatus;
}
