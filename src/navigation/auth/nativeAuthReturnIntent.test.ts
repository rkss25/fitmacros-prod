import { describe, expect, it } from 'vitest';

import { resolveNativeProtectedReturnPath } from './nativeAuthReturnIntent';

describe('native auth return intent', () => {
  it('preserves canonical protected route intent across authentication', () => {
    expect(resolveNativeProtectedReturnPath('/history')).toBe('/history');
    expect(resolveNativeProtectedReturnPath('/projection-simulator?mode=target')).toBe('/projection-simulator');
    expect(resolveNativeProtectedReturnPath(['/profile'])).toBe('/profile');
  });

  it('rejects public, auth, onboarding, route-group, and unknown destinations', () => {
    expect(resolveNativeProtectedReturnPath('/login')).toBeNull();
    expect(resolveNativeProtectedReturnPath('/onboarding')).toBeNull();
    expect(resolveNativeProtectedReturnPath('/pricing')).toBeNull();
    expect(resolveNativeProtectedReturnPath('/(protected)/today')).toBeNull();
    expect(resolveNativeProtectedReturnPath('/unknown')).toBeNull();
  });
});
