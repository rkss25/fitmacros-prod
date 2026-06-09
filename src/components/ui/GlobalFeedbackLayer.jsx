import { useEffect } from 'react';
import ToastNotice from './ToastNotice';
import { useUiStore } from '../../stores/uiStore';
import {
  canUseAdsQaControls,
  clearAdsQaState,
  disableMarketingConsentForAdsQa,
  enableAdsPlaceholderPreview,
  enableMarketingConsentForAdsQa,
  getAdsQaStatus,
  setAdsQaState,
} from '../../lib/ads/adsQaRuntime';

export default function GlobalFeedbackLayer({ suppressLoading = false } = {}) {
  const feedback = useUiStore((state) => state.feedback);
  const showFeedbackToast = useUiStore((state) => state.showFeedbackToast);
  const clearFeedbackToast = useUiStore((state) => state.clearFeedbackToast);

  useEffect(() => {
    if (!shouldInstallFeedbackQaHelpers()) return undefined;

    const previousQa = window.fitmacrosQa && typeof window.fitmacrosQa === 'object'
      ? window.fitmacrosQa
      : {};
    const helpers = {
      ...previousQa,
      showToast: (options = {}) => showFeedbackToast(options),
      clearToast: () => clearFeedbackToast(),
      ads: canUseAdsQaControls() ? {
        status: () => getAdsQaStatus(),
        previewPlaceholders: () => enableAdsPlaceholderPreview(),
        forcePlaceholders: () => setAdsQaState({ forcePlaceholder: true, disableDefaultPreview: false }),
        useLiveAds: () => setAdsQaState({ forcePlaceholder: false, bypassConsent: false, disableDefaultPreview: true }),
        bypassConsent: (enabled = true) => setAdsQaState({ bypassConsent: Boolean(enabled) }),
        bypassPremiumGate: (enabled = true) => setAdsQaState({ bypassPremiumGate: Boolean(enabled) }),
        enableMarketingConsent: () => enableMarketingConsentForAdsQa(),
        disableMarketingConsent: () => disableMarketingConsentForAdsQa(),
        reset: () => clearAdsQaState(),
      } : previousQa.ads,
    };

    window.fitmacrosQa = helpers;

    return () => {
      if (window.fitmacrosQa === helpers) {
        window.fitmacrosQa = previousQa;
      }
    };
  }, [clearFeedbackToast, showFeedbackToast]);

  useEffect(() => {
    if (suppressLoading) {
      clearFeedbackToast();
    }
  }, [clearFeedbackToast, suppressLoading]);

  if (suppressLoading) {
    return null;
  }

  return (
    <ToastNotice
      open={feedback.toast.open}
      variant={feedback.toast.variant}
      message={feedback.toast.message}
      duration={feedback.toast.duration}
      dismissible={feedback.toast.dismissible}
      persistent={feedback.toast.persistent}
      actionLabel={feedback.toast.actionLabel}
      actionAriaLabel={feedback.toast.actionAriaLabel}
      onAction={feedback.toast.onAction}
      onDismiss={feedback.toast.onDismiss}
      onClose={clearFeedbackToast}
      placement="top"
      toastKey={feedback.toast.id}
    />
  );
}

function shouldInstallFeedbackQaHelpers() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.DEV) return true;

  const hostname = window.location.hostname;

  return hostname === 'staging.fitmacros.app' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.local-credentialless.webcontainer.io') ||
    hostname.endsWith('.webcontainer.io');
}
