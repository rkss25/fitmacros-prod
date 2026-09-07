import { describe, expect, it } from 'vitest';

import {
  AUTH_LOADER_MESSAGES,
  ONBOARDING_STATUS,
  getAuthLoadingMessage,
  getConfirmedOnboardingStatus,
  getResolvedOnboardingStatus,
  isProfileKnown,
  resolveAuthRouteGate,
  resolveAuthSessionStatus,
  resolvePostAuthPath,
} from './authSessionModel';

describe('authSessionModel', () => {
  it('preserves the current text-free branded startup loader contract', () => {
    expect(AUTH_LOADER_MESSAGES).toEqual({
      preparing: '',
      signingIn: '',
      preparingOnboarding: '',
      openingApp: '',
    });
    expect(getAuthLoadingMessage({ authReady: false })).toBe('');
    expect(getAuthLoadingMessage({ authLoginHandoffActive: true })).toBe('');
  });

  it('resolves onboarding from the same confirmed profile/bootstrap signals', () => {
    expect(getConfirmedOnboardingStatus({ profile: { onboardingCompleted: true } }))
      .toBe(ONBOARDING_STATUS.complete);
    expect(getConfirmedOnboardingStatus({ profile: { onboardingCompleted: false } }))
      .toBe(ONBOARDING_STATUS.incomplete);
    expect(getConfirmedOnboardingStatus({ wasCreated: true }))
      .toBe(ONBOARDING_STATUS.incomplete);
    expect(getConfirmedOnboardingStatus()).toBe(ONBOARDING_STATUS.unknown);
  });

  it('preserves the legacy degraded profile-read behavior for authenticated users', () => {
    expect(getResolvedOnboardingStatus({
      userId: 'user_123',
      bootstrapStatus: 'failed',
    })).toBe(ONBOARDING_STATUS.complete);
    expect(isProfileKnown({
      userId: 'user_123',
      onboardingStatus: ONBOARDING_STATUS.unknown,
      bootstrapStatus: 'failed',
    })).toBe(true);
  });

  it('keeps the session restoring until auth and authenticated profile status are known', () => {
    expect(resolveAuthSessionStatus({ authReady: false })).toBe('restoring');
    expect(resolveAuthSessionStatus({ authReady: true, authLoading: true })).toBe('restoring');
    expect(resolveAuthSessionStatus({
      authReady: true,
      authLoginHandoffActive: true,
      userId: 'user_123',
      profileKnown: true,
    })).toBe('restoring');
    expect(resolveAuthSessionStatus({
      authReady: true,
      userId: 'user_123',
      profileKnown: false,
    })).toBe('restoring');
    expect(resolveAuthSessionStatus({ authReady: true })).toBe('guest');
    expect(resolveAuthSessionStatus({
      authReady: true,
      userId: 'user_123',
      profileKnown: true,
    })).toBe('authenticated');
  });

  it('resolves post-auth destination without inventing a second routing policy', () => {
    expect(resolvePostAuthPath({ status: 'guest', onboardingStatus: ONBOARDING_STATUS.unknown }))
      .toBe('/login');
    expect(resolvePostAuthPath({ status: 'authenticated', onboardingStatus: ONBOARDING_STATUS.incomplete }))
      .toBe('/onboarding');
    expect(resolvePostAuthPath({ status: 'authenticated', onboardingStatus: ONBOARDING_STATUS.complete }))
      .toBe('/today');
  });

  it('guards auth, onboarding, and protected route groups with the same startup decision model', () => {
    expect(resolveAuthRouteGate({
      kind: 'auth',
      status: 'restoring',
      onboardingStatus: ONBOARDING_STATUS.unknown,
    })).toEqual({ action: 'loading' });
    expect(resolveAuthRouteGate({
      kind: 'auth',
      status: 'guest',
      onboardingStatus: ONBOARDING_STATUS.unknown,
    })).toEqual({ action: 'render' });
    expect(resolveAuthRouteGate({
      kind: 'auth',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.incomplete,
    })).toEqual({ action: 'redirect', href: '/onboarding' });
    expect(resolveAuthRouteGate({
      kind: 'auth',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.complete,
    })).toEqual({ action: 'redirect', href: '/today' });

    expect(resolveAuthRouteGate({
      kind: 'protected',
      status: 'guest',
      onboardingStatus: ONBOARDING_STATUS.unknown,
    })).toEqual({ action: 'redirect', href: '/login' });
    expect(resolveAuthRouteGate({
      kind: 'protected',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.incomplete,
    })).toEqual({ action: 'redirect', href: '/onboarding' });
    expect(resolveAuthRouteGate({
      kind: 'protected',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.complete,
    })).toEqual({ action: 'render' });

    expect(resolveAuthRouteGate({
      kind: 'onboarding',
      status: 'guest',
      onboardingStatus: ONBOARDING_STATUS.unknown,
    })).toEqual({ action: 'redirect', href: '/login' });
    expect(resolveAuthRouteGate({
      kind: 'onboarding',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.incomplete,
    })).toEqual({ action: 'render' });
    expect(resolveAuthRouteGate({
      kind: 'onboarding',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.complete,
    })).toEqual({ action: 'redirect', href: '/today' });
  });
});
