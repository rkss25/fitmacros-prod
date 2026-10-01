import { describe, expect, it } from 'vitest';

import { ONBOARDING_STATUS, resolveAuthRouteGate } from '@/runtime/auth/authSessionModel';

describe('Expo auth/onboarding route gate integration', () => {
  it('routes an authenticated incomplete profile into onboarding', () => {
    expect(resolveAuthRouteGate({
      kind: 'protected',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.incomplete,
    })).toEqual({ action: 'redirect', href: '/onboarding' });
  });

  it('prevents onboarding bypass until setup is complete', () => {
    expect(resolveAuthRouteGate({
      kind: 'protected',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.incomplete,
    })).toMatchObject({ action: 'redirect', href: '/onboarding' });

    expect(resolveAuthRouteGate({
      kind: 'protected',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.complete,
    })).toEqual({ action: 'render' });
  });

  it('keeps completed users out of onboarding', () => {
    expect(resolveAuthRouteGate({
      kind: 'onboarding',
      status: 'authenticated',
      onboardingStatus: ONBOARDING_STATUS.complete,
    })).toEqual({ action: 'redirect', href: '/today' });
  });
});
