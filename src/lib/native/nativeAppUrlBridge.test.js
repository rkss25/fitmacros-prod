import { describe, expect, it } from 'vitest';
import { getTrustedNativeAuthUrl } from './nativeAppUrlBridge';

describe('nativeAppUrlBridge', () => {
  it('accepts only production login links used by Firebase email sign-in', () => {
    expect(getTrustedNativeAuthUrl('https://fitmacros.app/login?mode=signIn&oobCode=abc')).toContain('oobCode=abc');
    expect(getTrustedNativeAuthUrl('https://www.fitmacros.app/login?mode=signIn&oobCode=abc')).toContain('oobCode=abc');
    expect(getTrustedNativeAuthUrl('fitmacros://login?mode=signIn&oobCode=abc')).toContain('fitmacros://login');
  });

  it('rejects untrusted hosts and unrelated routes', () => {
    expect(getTrustedNativeAuthUrl('https://evil.example/login?oobCode=abc')).toBe('');
    expect(getTrustedNativeAuthUrl('https://fitmacros.app/today?oobCode=abc')).toBe('');
    expect(getTrustedNativeAuthUrl('javascript:alert(1)')).toBe('');
  });
});
