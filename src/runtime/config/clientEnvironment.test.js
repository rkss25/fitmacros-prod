import { describe, expect, it } from 'vitest';
import {
  CLIENT_ENVIRONMENT_MAP,
  SERVER_ONLY_ENVIRONMENT_KEYS,
  mapExpoPublicEnvironment,
  resolveClientEnvironment,
} from './clientEnvironment';

describe('clientEnvironment', () => {
  it('maps Expo public names onto the legacy client-safe shape without server keys', () => {
    const result = mapExpoPublicEnvironment({
      EXPO_PUBLIC_APP_ENV: 'staging',
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'fitmacros-test',
      EXPO_PUBLIC_PADDLE_CLIENT_TOKEN: 'public-client-token',
      RESEND_FROM_EMAIL: 'must-not-map@example.com',
    });

    expect(result.VITE_APP_ENV).toBe('staging');
    expect(result.VITE_FIREBASE_PROJECT_ID).toBe('fitmacros-test');
    expect(result.VITE_PADDLE_CLIENT_TOKEN).toBe('public-client-token');
    expect(result.RESEND_FROM_EMAIL).toBeUndefined();
  });

  it('prefers the live Vite environment during the dual-client migration window', () => {
    const viteEnvironment = {
      VITE_APP_ENV: 'development',
      VITE_FIREBASE_PROJECT_ID: 'vite-project',
      DEV: true,
      PROD: false,
      MODE: 'development',
    };

    expect(resolveClientEnvironment(viteEnvironment)).toBe(viteEnvironment);
  });

  it('falls back to the Expo public environment when Vite import.meta.env is unavailable', () => {
    const result = resolveClientEnvironment(undefined, {
      EXPO_PUBLIC_APP_ENV: 'production',
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'expo-project',
      EXPO_PUBLIC_PADDLE_CLIENT_TOKEN: 'expo-public-client-token',
    });

    expect(result.VITE_APP_ENV).toBe('production');
    expect(result.VITE_FIREBASE_PROJECT_ID).toBe('expo-project');
    expect(result.VITE_PADDLE_CLIENT_TOKEN).toBe('expo-public-client-token');
  });

  it('uses EXPO_PUBLIC names only for client mappings', () => {
    for (const expoKey of Object.values(CLIENT_ENVIRONMENT_MAP)) {
      expect(expoKey.startsWith('EXPO_PUBLIC_')).toBe(true);
      expect(SERVER_ONLY_ENVIRONMENT_KEYS).not.toContain(expoKey);
    }
  });
});
