import { describe, expect, it } from 'vitest';

import {
  AUTH_PROVIDER_IDS,
  normalizeAuthProviderId,
  resolveFirebaseUserPrimaryProvider,
} from './authProviders';

describe('auth provider helpers', () => {
  it('normalizes supported provider ids and falls back safely', () => {
    expect(normalizeAuthProviderId(AUTH_PROVIDER_IDS.GOOGLE)).toBe('google');
    expect(normalizeAuthProviderId(AUTH_PROVIDER_IDS.FACEBOOK)).toBe('facebook');
    expect(normalizeAuthProviderId(AUTH_PROVIDER_IDS.EMAIL_LINK)).toBe('email_link');
    expect(normalizeAuthProviderId('unsupported')).toBe('unknown');
    expect(normalizeAuthProviderId('', AUTH_PROVIDER_IDS.GOOGLE)).toBe('google');
  });

  it('resolves Firebase provider ids into fitmacros auth provider ids', () => {
    expect(resolveFirebaseUserPrimaryProvider({ providerData: [{ providerId: 'google.com' }] })).toBe('google');
    expect(resolveFirebaseUserPrimaryProvider({ providerData: [{ providerId: 'facebook.com' }] })).toBe('facebook');
    expect(resolveFirebaseUserPrimaryProvider({ providerData: [{ providerId: 'password' }] })).toBe('email_link');
  });

  it('uses the supplied fallback when Firebase provider data is unavailable', () => {
    expect(resolveFirebaseUserPrimaryProvider(null, AUTH_PROVIDER_IDS.FACEBOOK)).toBe('facebook');
    expect(resolveFirebaseUserPrimaryProvider({ providerData: [] }, AUTH_PROVIDER_IDS.EMAIL_LINK)).toBe('email_link');
    expect(resolveFirebaseUserPrimaryProvider({ providerData: [{ providerId: 'github.com' }] })).toBe('unknown');
  });
});
