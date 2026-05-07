export const CONSENT_STORAGE_KEY = 'fitmacros_consent_v1';
export const CONSENT_VERSION = 1;

export const consentCategories = Object.freeze({
  necessary: 'necessary',
  analytics: 'analytics',
  marketing: 'marketing',
});

export function createDefaultConsentState() {
  return Object.freeze({
    version: CONSENT_VERSION,
    necessary: true,
    analytics: false,
    marketing: false,
    hasInteracted: false,
    updatedAt: null,
  });
}

export function normalizeConsentState(value) {
  const defaults = createDefaultConsentState();

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ...defaults };
  }

  const normalizedUpdatedAt =
    typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
      ? value.updatedAt
      : null;

  return {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: Boolean(value.analytics),
    marketing: Boolean(value.marketing),
    hasInteracted: Boolean(value.hasInteracted),
    updatedAt: normalizedUpdatedAt,
  };
}

export function buildConsentStateUpdate(currentState, updates = {}) {
  const nextState = normalizeConsentState({
    ...currentState,
    ...updates,
    hasInteracted: true,
    updatedAt: Date.now(),
  });

  return nextState;
}
