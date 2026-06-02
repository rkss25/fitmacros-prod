import { useEffect, useState } from 'react';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
import {
  useBillingConnectionState,
  useBillingStatusNotice,
  useDismissBillingStatusNoticeAction,
} from '../../stores/billingStore.selectors';

import styles from './NetworkStatusBanner.module.css';

export default function NetworkStatusBanner() {
  const { offline } = useNetworkStatus();
  const billingStatusNotice = useBillingStatusNotice();
  const billingConnectionState = useBillingConnectionState();
  const dismissBillingStatusNotice = useDismissBillingStatusNoticeAction();
  const [offlineDismissed, setOfflineDismissed] = useState(false);

  // Reset dismissed state when connection is restored and goes offline again
  useEffect(() => {
    if (!offline) {
      setOfflineDismissed(false);
    }
  }, [offline]);

  const banners = [];

  if (offline && !offlineDismissed) {
    banners.push({
      id: 'offline',
      tone: 'danger',
      title: 'You are offline',
      message:
        'fitmacros will continue save actions automatically when your connection returns.',
      dismissible: true,
      onDismiss: () => setOfflineDismissed(true),
    });
  }

  if (billingStatusNotice) {
    banners.push({
      id: 'billing',
      tone: billingConnectionState === 'degraded' ? 'warning' : 'neutral',
      title: 'Subscription status needs attention',
      message: billingStatusNotice,
      dismissible: true,
      onDismiss: dismissBillingStatusNotice,
    });
  }

  if (!banners.length) {
    return null;
  }

  return (
    <div className={styles.wrap} aria-live="polite">
      {banners.map((banner) => {
        const toneClassName = banner.tone === 'danger' ? styles.danger : styles.warning;

        return (
          <div key={banner.id} className={[styles.banner, toneClassName].join(' ')} role="status">
            <div className={styles.header}>
              <div className={styles.title}>{banner.title}</div>
              {banner.dismissible ? (
                <button
                  type="button"
                  aria-label={`Dismiss ${banner.title}`}
                  onClick={banner.onDismiss}
                  className={styles.dismissButton}
                >
                  Dismiss
                </button>
              ) : null}
            </div>
            <div className={styles.message}>{banner.message}</div>
          </div>
        );
      })}
    </div>
  );
}
