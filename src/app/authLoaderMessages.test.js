import { describe, expect, it } from 'vitest';

import {
  AUTH_LOADER_MESSAGES,
  ONBOARDING_STATUS,
  getAuthLoadingMessage,
  getConfirmedOnboardingStatus,
} from './authLoaderMessages';

describe('authLoaderMessages', () => {
  it('uses neutral startup copy for normal auth/session restore', () => {
    expect(AUTH_LOADER_MESSAGES.preparing).toBe('Preparing fitmacros...');
    expect(
      getAuthLoadingMessage({
        authReady: false,
        userId: '',
        profileKnown: false,
      })
    ).toBe(AUTH_LOADER_MESSAGES.preparing);
  });

  it('uses onboarding preparation copy when refreshing the onboarding route', () => {
    expect(AUTH_LOADER_MESSAGES.preparingOnboarding).toBe('Preparing onboarding...');
    expect(
      getAuthLoadingMessage({
        authReady: false,
        isOnboardingRoute: true,
        userId: '',
        profileKnown: false,
      })
    ).toBe(AUTH_LOADER_MESSAGES.preparingOnboarding);
  });

  it('uses sign-in copy only during a real Google handoff while profile status is unknown', () => {
    expect(AUTH_LOADER_MESSAGES.signingIn).toBe('Signing you in...');
    expect(
      getAuthLoadingMessage({
        authLoginHandoffActive: true,
        authReady: true,
        userId: 'user_123',
        profileKnown: false,
        onboardingStatus: ONBOARDING_STATUS.unknown,
      })
    ).toBe(AUTH_LOADER_MESSAGES.signingIn);

    expect(
      getAuthLoadingMessage({
        authLoginHandoffActive: true,
        authReady: true,
        userId: 'user_123',
        profileKnown: true,
        onboardingStatus: ONBOARDING_STATUS.complete,
      })
    ).toBe(AUTH_LOADER_MESSAGES.preparing);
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

  it('does not use onboarding copy for onboarded app refreshes', () => {
    expect(
      getAuthLoadingMessage({
        authReady: true,
        isOnboardingRoute: false,
        onboardingStatus: ONBOARDING_STATUS.complete,
        profileKnown: true,
        userId: 'user_123',
      })
    ).toBe(AUTH_LOADER_MESSAGES.preparing);
  });
});
