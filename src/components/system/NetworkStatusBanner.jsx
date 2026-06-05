import { useEffect, useRef, useState } from 'react';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
import usePwaUpdateAvailable from '../../lib/hooks/usePwaUpdateAvailable';
import { useUiStore } from '../../stores/uiStore';

export default function NetworkStatusBanner() {
  const { offline } = useNetworkStatus();
  const { available: pwaUpdateAvailable, applyUpdate: applyPwaUpdate } = usePwaUpdateAvailable();
  const showFeedbackToast = useUiStore((state) => state.showFeedbackToast);
  const [offlineDismissed, setOfflineDismissed] = useState(false);
  const pwaUpdateShownRef = useRef(false);

  useEffect(() => {
    if (!offline) {
      setOfflineDismissed(false);
      return;
    }

    if (offlineDismissed) return;

    showFeedbackToast({
      variant: 'error',
      message: 'You are offline. We’ll keep trying.',
      persistent: true,
      dismissible: true,
      onDismiss: () => setOfflineDismissed(true),
    });
  }, [offline, offlineDismissed, showFeedbackToast]);

  useEffect(() => {
    if (!pwaUpdateAvailable || pwaUpdateShownRef.current) return;

    pwaUpdateShownRef.current = true;
    showFeedbackToast({
      variant: 'info',
      message: 'A newer version is available.',
      persistent: true,
      dismissible: true,
      actionLabel: 'Reload',
      actionAriaLabel: 'Reload fitmacros to use the latest version',
      onAction: applyPwaUpdate,
    });
  }, [applyPwaUpdate, pwaUpdateAvailable, showFeedbackToast]);

  return null;
}
