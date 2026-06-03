import { describe, expect, it } from 'vitest';

import {
  AUTH_LOADER_MESSAGES,
  ONBOARDING_STATUS,
  getAuthLoadingMessage,
  getConfirmedOnboardingStatus,
} from './authLoaderMessages';

describe('authLoaderMessages', () => {
  it('keeps app-level loading copy empty for the branded loader', () => {
    expect(AUTH_LOADER_MESSAGES.preparing).toBe('');
    expect(AUTH_LOADER_MESSAGES.preparingOnboarding).toBe('');
    expect(AUTH_LOADER_MESSAGES.signingIn).toBe('');
    expect(AUTH_LOADER_MESSAGES.openingApp).toBe('');
  });

  it('returns an empty message for normal auth/session restore', () => {
    expect(
      getAuthLoadingMessage({
        authReady: false,
        userId: '',
        profileKnown: false,
      })
    ).toBe('');
  });

  it('returns an empty message when refreshing the onboarding route', () => {
    expect(
      getAuthLoadingMessage({
        authReady: false,
        isOnboardingRoute: true,
        userId: '',
        profileKnown: false,
      })
    ).toBe('');
  });

  it('keeps sign-in handoff branded and text-free while profile status is unknown', () => {
    expect(
      getAuthLoadingMessage({
        authLoginHandoffActive: true,
        authReady: true,
        userId: 'user_123',
        profileKnown: false,
        onboardingStatus: ONBOARDING_STATUS.unknown,
      })
    ).toBe('');

    expect(
      getAuthLoadingMessage({
        authLoginHandoffActive: true,
        authReady: true,
        userId: 'user_123',
        profileKnown: true,
        onboardingStatus: ONBOARDING_STATUS.complete,
      })
    ).toBe('');
  });

  it('resolves confirmed onboarding status from confirmed profile/bootstrap data only', () => {
    expect(
      getConfirmedOnboardingStatus({
        profile: { onboardingCompleted: true },
      })
    ).toBe(ONBOARDING_STATUS.complete);

    expect(
      getConfirmedOnboardingStatus({
        profile: { onboardingCompleted: false },
      })
    ).toBe(ONBOARDING_STATUS.incomplete);

    expect(
      getConfirmedOnboardingStatus({ wasCreated: true })
    ).toBe(ONBOARDING_STATUS.incomplete);

    expect(getConfirmedOnboardingStatus()).toBe(ONBOARDING_STATUS.unknown);
  });

  it('does not show onboarding copy for onboarded app refreshes', () => {
    expect(
      getAuthLoadingMessage({
        authReady: true,
        isOnboardingRoute: false,
        onboardingStatus: ONBOARDING_STATUS.complete,
        profileKnown: true,
        userId: 'user_123',
      })
    ).toBe('');
  });
});
