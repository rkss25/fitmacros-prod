import {
  buildConsentStateUpdate,
  createDefaultConsentState,
  normalizeConsentState,
} from './consentTypes';
import {
  readStoredConsentState,
  writeStoredConsentState,
} from './consentStorage';

const consentListeners = new Set();
let consentState = readStoredConsentState();

function notifyConsentListeners() {
  consentListeners.forEach((listener) => {
    try {
      listener(consentState);
    } catch {
      // Listener failures must not break consent persistence.
    }
  });
}

function setConsentState(nextState) {
  consentState = normalizeConsentState(nextState);
  writeStoredConsentState(consentState);
  notifyConsentListeners();
  return consentState;
}

export function getConsentState() {
  return consentState;
}

export function subscribeConsent(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

export function restoreConsentState(preferredState = null) {
  if (preferredState && typeof preferredState === 'object' && !Array.isArray(preferredState)) {
    return setConsentState(preferredState);
  }

  consentState = readStoredConsentState();
  notifyConsentListeners();
  return consentState;
}

export function resetConsentStateForTests() {
  consentState = createDefaultConsentState();
  notifyConsentListeners();
  return consentState;
}

export function hasUserMadeConsentDecision() {
  return Boolean(consentState.hasInteracted);
}

export function canTrackAnalytics() {
  return Boolean(consentState.analytics && consentState.hasInteracted);
}

export function canTrackMarketing() {
  return Boolean(consentState.marketing && consentState.hasInteracted);
}

export function acceptAllConsent() {
  return setConsentState(
    buildConsentStateUpdate(consentState, {
      analytics: true,
      marketing: true,
    })
  );
}

export function rejectNonEssentialConsent() {
  return setConsentState(
    buildConsentStateUpdate(consentState, {
      analytics: false,
      marketing: false,
    })
  );
}

export function saveConsentPreferences({ analytics = false, marketing = false } = {}) {
  return setConsentState(
    buildConsentStateUpdate(consentState, {
      analytics: Boolean(analytics),
      marketing: Boolean(marketing),
    })
  );
}
