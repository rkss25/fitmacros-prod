export const AUTH_PROVIDER_IDS = Object.freeze({
  GOOGLE: 'google',
  FACEBOOK: 'facebook',
  EMAIL_LINK: 'email_link',
  UNKNOWN: 'unknown',
});

const FIREBASE_PROVIDER_TO_AUTH_PROVIDER = Object.freeze({
  'google.com': AUTH_PROVIDER_IDS.GOOGLE,
  'facebook.com': AUTH_PROVIDER_IDS.FACEBOOK,
  password: AUTH_PROVIDER_IDS.EMAIL_LINK,
});

const AUTH_PROVIDER_VALUES = new Set(Object.values(AUTH_PROVIDER_IDS));

export function normalizeAuthProviderId(providerId, fallback = AUTH_PROVIDER_IDS.UNKNOWN) {
  const normalizedProviderId = String(providerId || '').trim();

  if (AUTH_PROVIDER_VALUES.has(normalizedProviderId)) {
    return normalizedProviderId;
  }

  return AUTH_PROVIDER_VALUES.has(fallback) ? fallback : AUTH_PROVIDER_IDS.UNKNOWN;
}

export function resolveFirebaseUserPrimaryProvider(user, fallback = AUTH_PROVIDER_IDS.UNKNOWN) {
  const providerData = Array.isArray(user?.providerData) ? user.providerData : [];
  const firebaseProviderId = String(providerData[0]?.providerId || '').trim();

  return normalizeAuthProviderId(
    FIREBASE_PROVIDER_TO_AUTH_PROVIDER[firebaseProviderId],
    fallback
  );
}
