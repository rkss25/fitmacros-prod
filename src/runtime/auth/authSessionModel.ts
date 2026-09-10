export const AUTH_LOADER_MESSAGES = Object.freeze({
  preparing: '',
  signingIn: '',
  preparingOnboarding: '',
  openingApp: '',
} as const);

export const ONBOARDING_STATUS = Object.freeze({
  unknown: 'unknown',
  incomplete: 'incomplete',
  complete: 'complete',
} as const);

export type OnboardingStatus = (typeof ONBOARDING_STATUS)[keyof typeof ONBOARDING_STATUS];
export type AuthSessionStatus = 'restoring' | 'guest' | 'authenticated';
export type AuthRouteGateKind = 'auth' | 'onboarding' | 'protected';
export type AuthRouteTarget = '/login' | '/onboarding' | '/today';
export type AuthRouteGateDecision =
  | Readonly<{ action: 'loading' }>
  | Readonly<{ action: 'render' }>
  | Readonly<{ action: 'redirect'; href: AuthRouteTarget }>;

export function getConfirmedOnboardingStatus({
  profile = null,
  wasCreated = false,
}: {
  profile?: Record<string, unknown> | null;
  wasCreated?: boolean;
} = {}): OnboardingStatus {
  if (profile?.onboardingCompleted === true) {
    return ONBOARDING_STATUS.complete;
  }

  if (profile?.onboardingCompleted === false || wasCreated) {
    return ONBOARDING_STATUS.incomplete;
  }

  return ONBOARDING_STATUS.unknown;
}

export function getResolvedOnboardingStatus({
  profile = null,
  wasCreated = false,
  bootstrapStatus = 'idle',
  userId = '',
}: {
  profile?: Record<string, unknown> | null;
  wasCreated?: boolean;
  bootstrapStatus?: string;
  userId?: string;
} = {}): OnboardingStatus {
  const confirmedStatus = getConfirmedOnboardingStatus({ profile, wasCreated });

  if (
    confirmedStatus === ONBOARDING_STATUS.unknown
    && String(userId || '').trim()
    && bootstrapStatus === 'failed'
  ) {
    // Preserve the legacy/reference degraded-read behavior: an authenticated
    // user is not forced back into onboarding merely because profile bootstrap
    // could not be confirmed during startup.
    return ONBOARDING_STATUS.complete;
  }

  return confirmedStatus;
}

export function isProfileKnown({
  userId = '',
  onboardingStatus = ONBOARDING_STATUS.unknown,
  bootstrapStatus = 'idle',
}: {
  userId?: string;
  onboardingStatus?: OnboardingStatus;
  bootstrapStatus?: string;
} = {}): boolean {
  return Boolean(
    String(userId || '').trim()
      && (
        onboardingStatus !== ONBOARDING_STATUS.unknown
        || bootstrapStatus === 'failed'
      )
  );
}

export function resolveAuthSessionStatus({
  authReady = false,
  authLoading = false,
  authLoginHandoffActive = false,
  userId = '',
  profileKnown = false,
}: {
  authReady?: boolean;
  authLoading?: boolean;
  authLoginHandoffActive?: boolean;
  userId?: string;
  profileKnown?: boolean;
} = {}): AuthSessionStatus {
  const hasUser = Boolean(String(userId || '').trim());

  if (
    !authReady
    || authLoading
    || authLoginHandoffActive
    || (hasUser && !profileKnown)
  ) {
    return 'restoring';
  }

  return hasUser ? 'authenticated' : 'guest';
}

export function resolvePostAuthPath({
  status,
  onboardingStatus,
}: {
  status: AuthSessionStatus;
  onboardingStatus: OnboardingStatus;
}): AuthRouteTarget {
  if (status !== 'authenticated') {
    return '/login';
  }

  return onboardingStatus === ONBOARDING_STATUS.incomplete
    ? '/onboarding'
    : '/today';
}

export function resolveAuthRouteGate({
  kind,
  status,
  onboardingStatus,
}: {
  kind: AuthRouteGateKind;
  status: AuthSessionStatus;
  onboardingStatus: OnboardingStatus;
}): AuthRouteGateDecision {
  if (status === 'restoring') {
    // Auth routes are safe to present while Firebase restores the session.
    // Known authenticated browsers are already hidden pre-hydration by the
    // non-sensitive session hint, so showing the login surface here avoids an
    // unnecessary full-screen loader for normal guest entry without exposing
    // protected content. Onboarding/protected routes remain blocked.
    return kind === 'auth'
      ? Object.freeze({ action: 'render' })
      : Object.freeze({ action: 'loading' });
  }

  if (kind === 'auth') {
    if (status === 'guest') {
      return Object.freeze({ action: 'render' });
    }

    return Object.freeze({
      action: 'redirect',
      href: resolvePostAuthPath({ status, onboardingStatus }),
    });
  }

  if (status === 'guest') {
    return Object.freeze({ action: 'redirect', href: '/login' });
  }

  if (kind === 'onboarding') {
    return onboardingStatus === ONBOARDING_STATUS.incomplete
      ? Object.freeze({ action: 'render' })
      : Object.freeze({ action: 'redirect', href: '/today' });
  }

  return onboardingStatus === ONBOARDING_STATUS.incomplete
    ? Object.freeze({ action: 'redirect', href: '/onboarding' })
    : Object.freeze({ action: 'render' });
}

export function getAuthLoadingMessage({
  authLoading = false,
  authLoginHandoffActive = false,
  authReady = false,
  isOnboardingRoute = false,
  onboardingStatus = ONBOARDING_STATUS.unknown,
  profileKnown = false,
  userId = '',
}: {
  authLoading?: boolean;
  authLoginHandoffActive?: boolean;
  authReady?: boolean;
  isOnboardingRoute?: boolean;
  onboardingStatus?: OnboardingStatus;
  profileKnown?: boolean;
  userId?: string;
} = {}): string {
  if (authLoginHandoffActive && (!authReady || authLoading || !profileKnown)) {
    return AUTH_LOADER_MESSAGES.signingIn;
  }

  if (
    isOnboardingRoute
    && (!authReady || authLoading || !userId || !profileKnown || onboardingStatus === ONBOARDING_STATUS.incomplete)
  ) {
    return AUTH_LOADER_MESSAGES.preparingOnboarding;
  }

  return AUTH_LOADER_MESSAGES.preparing;
}
