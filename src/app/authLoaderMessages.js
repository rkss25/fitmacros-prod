export const AUTH_LOADER_MESSAGES = {
  preparing: 'Preparing fitmacros...',
  signingIn: 'Signing you in...',
  preparingOnboarding: 'Preparing onboarding...',
  openingApp: 'Opening fitmacros...',
};

export const ONBOARDING_STATUS = {
  unknown: 'unknown',
  incomplete: 'incomplete',
  complete: 'complete',
};

export function getConfirmedOnboardingStatus({
  profile = null,
  wasCreated = false,
} = {}) {
  if (profile?.onboardingCompleted === true) {
    return ONBOARDING_STATUS.complete;
  }

  if (profile?.onboardingCompleted === false || wasCreated) {
    return ONBOARDING_STATUS.incomplete;
  }

  return ONBOARDING_STATUS.unknown;
}

export function getAuthLoadingMessage({
  authLoading = false,
  authLoginHandoffActive = false,
  authReady = false,
  isOnboardingRoute = false,
  onboardingStatus = ONBOARDING_STATUS.unknown,
  profileKnown = false,
  userId = '',
} = {}) {
  if (authLoginHandoffActive && (!authReady || authLoading || !profileKnown)) {
    return AUTH_LOADER_MESSAGES.signingIn;
  }

  if (
    isOnboardingRoute &&
    (!authReady || authLoading || !userId || !profileKnown || onboardingStatus === ONBOARDING_STATUS.incomplete)
  ) {
    return AUTH_LOADER_MESSAGES.preparingOnboarding;
  }

  return AUTH_LOADER_MESSAGES.preparing;
}
