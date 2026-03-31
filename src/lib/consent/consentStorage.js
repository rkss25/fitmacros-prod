import {
  CONSENT_STORAGE_KEY,
  createDefaultConsentState,
  normalizeConsentState,
} from './consentTypes';

function getConsentStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage && typeof window.localStorage.getItem === 'function'
    ? window.localStorage
    : null;
}

export function readStoredConsentState() {
  const fallbackState = createDefaultConsentState();
  const storage = getConsentStorage();

  if (!storage) {
    return fallbackState;
  }

  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);

    if (!raw) {
      return fallbackState;
    }

    return normalizeConsentState(JSON.parse(raw));
  } catch {
    try {
      storage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Ignore cleanup failure.
    }
    return fallbackState;
  }
}

export function writeStoredConsentState(consentState) {
  const storage = getConsentStorage();

  if (!storage) {
    return false;
  }

  try {
    storage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify(normalizeConsentState(consentState))
    );
    return true;
  } catch {
    return false;
  }
}
