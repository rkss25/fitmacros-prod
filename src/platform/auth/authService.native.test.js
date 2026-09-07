import { describe, expect, it, vi } from 'vitest';

import authService from './authService.native';

describe('authService.native', () => {
  it('provides a browser-free native compile contract', () => {
    const callback = vi.fn();
    const unsubscribe = authService.implementation.observeAuthState(callback);

    expect(authService.status.provider).toBe('react-native-firebase-auth');
    expect(authService.status.mode).toBe('pending');
    expect(authService.status.available).toBe(false);
    expect(callback).toHaveBeenCalledWith(null);
    expect(typeof unsubscribe).toBe('function');
  });

  it('fails closed before native auth provider activation', async () => {
    await expect(authService.implementation.signInWithGoogle()).rejects.toMatchObject({
      code: 'native_auth_provider_pending',
    });
  });
});
