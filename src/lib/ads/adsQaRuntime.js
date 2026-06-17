import { useSyncExternalStore } from 'react';

import {
  getConsentState,
  saveConsentPreferences,
} from '../consent/consentRuntime';
import {
  adsConfig,
  getEnabledAdPlacementKeys,
  getAdPlacementConfig,
  isAdSenseConfiguredForPlacement,
} from '../config/adsConfig';

const ADS_QA_STORAGE_KEY = 'fitmacros.ads.qa';
const listeners = new Set();

function canUseDom() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function canUseAdsQaControls() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.DEV) return true;

  const hostname = window.location.hostname;

  return hostname === 'staging.fitmacros.app' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.local-credentialless.webcontainer.io') ||
    hostname.endsWith('.webcontainer.io');
}

function normalizeQaState(state = {}) {
  if (!canUseAdsQaControls()) {
    return createDefaultAdsQaState();
  }

  return {
    forcePlaceholder: Boolean(state.forcePlaceholder),
    bypassConsent: Boolean(state.bypassConsent),
    bypassPremiumGate: Boolean(state.bypassPremiumGate),
    disableDefaultPreview: Boolean(state.disableDefaultPreview),
  };
}

function createDefaultAdsQaState() {
  return {
    forcePlaceholder: false,
    bypassConsent: false,
    bypassPremiumGate: false,
    disableDefaultPreview: false,
  };
}

function readStoredAdsQaState() {
  if (!canUseDom() || !canUseAdsQaControls()) {
    return createDefaultAdsQaState();
  }

  try {
    const rawValue = window.localStorage.getItem(ADS_QA_STORAGE_KEY);
    if (!rawValue) {
      return createDefaultAdsQaState();
    }

    return normalizeQaState(JSON.parse(rawValue));
  } catch {
    return createDefaultAdsQaState();
  }
}

let adsQaState = readStoredAdsQaState();

function notify() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // QA listeners must not break runtime rendering.
    }
  });
}

function writeAdsQaState(nextState) {
  adsQaState = normalizeQaState(nextState);

  if (canUseDom() && canUseAdsQaControls()) {
    try {
      const isDefault = !adsQaState.forcePlaceholder &&
        !adsQaState.bypassConsent &&
        !adsQaState.bypassPremiumGate &&
        !adsQaState.disableDefaultPreview;

      if (isDefault) {
        window.localStorage.removeItem(ADS_QA_STORAGE_KEY);
      } else {
        window.localStorage.setItem(ADS_QA_STORAGE_KEY, JSON.stringify(adsQaState));
      }
    } catch {
      // Storage failures should not affect app runtime.
    }
  }

  notify();
  return adsQaState;
}

export function getAdsQaState() {
  return adsQaState;
}

export function shouldUseDefaultAdsPlaceholderPreview() {
  return canUseAdsQaControls() &&
    adsConfig.qa?.previewPlaceholdersByDefault !== false &&
    !adsQaState.disableDefaultPreview;
}

export function subscribeAdsQaState(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAdsQaState() {
  return useSyncExternalStore(
    subscribeAdsQaState,
    getAdsQaState,
    getAdsQaState
  );
}

export function setAdsQaState(nextState = {}) {
  return writeAdsQaState({
    ...adsQaState,
    ...nextState,
  });
}

export function clearAdsQaState() {
  return writeAdsQaState(createDefaultAdsQaState());
}

export function enableAdsPlaceholderPreview() {
  return setAdsQaState({
    forcePlaceholder: true,
    bypassConsent: true,
    bypassPremiumGate: true,
  });
}

export function enableMarketingConsentForAdsQa() {
  return saveConsentPreferences({
    analytics: true,
    marketing: true,
  });
}

export function disableMarketingConsentForAdsQa() {
  return saveConsentPreferences({
    analytics: false,
    marketing: false,
  });
}

export function getAdsQaStatus() {
  const consent = getConsentState();
  const placements = getEnabledAdPlacementKeys().map((placementKey) => {
    const placement = getAdPlacementConfig(placementKey);

    return {
      key: placementKey,
      screen: placement.screen,
      enabled: placement.enabled,
      compact: placement.compact,
      minHeight: placement.minHeight,
      maxHeight: placement.maxHeight,
      adsenseConfigured: isAdSenseConfiguredForPlacement(placementKey),
      ignoresPremiumGate: placement.ignorePremiumGate,
    };
  });

  return {
    qaControlsAvailable: canUseAdsQaControls(),
    defaultPlaceholderPreview: shouldUseDefaultAdsPlaceholderPreview(),
    configEnabled: Boolean(adsConfig.enabled),
    provider: adsConfig.webProvider,
    publisherConfigured: Boolean(String(adsConfig.adsense?.publisherId || '').trim()),
    consent: {
      hasInteracted: Boolean(consent?.hasInteracted),
      marketing: Boolean(consent?.marketing),
      analytics: Boolean(consent?.analytics),
    },
    qa: getAdsQaState(),
    placements,
  };
}
