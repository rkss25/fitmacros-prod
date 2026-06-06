import { useEffect, useRef, useState } from 'react';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
import usePwaUpdateAvailable from '../../lib/hooks/usePwaUpdateAvailable';
import { useUiStore } from '../../stores/uiStore';
import { feedbackToastMaster } from '../../stores/uiStore.helpers';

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
      ...feedbackToastMaster.offline,
      onDismiss: () => setOfflineDismissed(true),
    });
  }, [offline, offlineDismissed, showFeedbackToast]);

  useEffect(() => {
    if (offline || !pwaUpdateAvailable || pwaUpdateShownRef.current) return;

    pwaUpdateShownRef.current = true;
    showFeedbackToast({
      ...feedbackToastMaster.updateAvailable,
      onAction: applyPwaUpdate,
    });
  }, [applyPwaUpdate, offline, pwaUpdateAvailable, showFeedbackToast]);

  return null;
}
