import {
  CONSENT_STORAGE_KEY,
  createDefaultConsentState,
  normalizeConsentState,
} from './consentTypes';

let consentStorageScope = 'guest';

function getConsentStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage && typeof window.localStorage.getItem === 'function'
    ? window.localStorage
    : null;
}

function getConsentStorageKey() {
  return `${CONSENT_STORAGE_KEY}:${consentStorageScope || 'guest'}`;
}

export function setConsentStorageScope(scope) {
  const normalizedScope = String(scope || '').trim();
  consentStorageScope = normalizedScope || 'guest';
  return consentStorageScope;
}

export function readStoredConsentState() {
  const fallbackState = createDefaultConsentState();
  const storage = getConsentStorage();

  if (!storage) {
    return fallbackState;
  }

  try {
    const raw = storage.getItem(getConsentStorageKey());

    if (!raw) {
      return fallbackState;
    }

    return normalizeConsentState(JSON.parse(raw));
  } catch {
    try {
      storage.removeItem(getConsentStorageKey());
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
      getConsentStorageKey(),
      JSON.stringify(normalizeConsentState(consentState))
    );
    return true;
  } catch {
    return false;
  }
}
