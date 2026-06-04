import { useEffect, useState } from 'react';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
import usePwaUpdateAvailable from '../../lib/hooks/usePwaUpdateAvailable';
import styles from './NetworkStatusBanner.module.css';

export default function NetworkStatusBanner() {
  const { offline } = useNetworkStatus();
  const { available: pwaUpdateAvailable, applyUpdate: applyPwaUpdate } = usePwaUpdateAvailable();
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

  if (pwaUpdateAvailable) {
    banners.push({
      id: 'pwa-update',
      tone: 'neutral',
      title: 'fitmacros was updated',
      message: 'Reload to continue with the latest version when you are not logging or editing.',
      actionLabel: 'Reload',
      onAction: applyPwaUpdate,
      dismissible: false,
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
              {banner.actionLabel ? (
                <button
                  type="button"
                  onClick={banner.onAction}
                  className={styles.dismissButton}
                >
                  {banner.actionLabel}
                </button>
              ) : null}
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
