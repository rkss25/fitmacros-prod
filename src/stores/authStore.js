import { create } from 'zustand';
import authService from '../platform/auth/authService.web';
import {
  AUTH_PROVIDER_IDS,
  normalizeAuthProviderId,
  resolveFirebaseUserPrimaryProvider,
} from '../lib/firebase/authProviders';
import { DEFAULT_ADMIN_CLAIMS, resolveAdminClaimsForUser } from '../lib/firebase/adminClaims';
import {
  ADMIN_PLAN_SIMULATION_MODES,
  clearStoredAdminPlanSimulationMode,
  isAdminPremiumSimulationMode,
  normalizeAdminPlanSimulationMode,
  resolveInitialAdminPlanSimulationMode,
  writeStoredAdminPlanSimulationMode,
} from '../lib/admin/adminTestingOverrides';
import { ensureUserProfileBootstrap } from '../lib/firebase/profileRepo';
import {
  clearAnalyticsUserContext,
  setAnalyticsUserContext,
  trackEvent,
} from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { emitStoreEvent, storeEvents } from '../lib/stores/storeEvents';

const {
  completeEmailLinkSignIn,
  completePendingEmailLinkSignIn,
  getPreferredGoogleSignInMethod,
  isCurrentEmailSignInLink,
  observeAuthState,
  resolveGoogleRedirectSignInResult,
  sendEmailSignInLink,
  signInWithFacebook,
  signInWithGoogle,
  signOutUser,
} = authService.implementation;



function getGoogleAuthErrorMessage(error) {
  const code = String(error?.code || '');

  if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in pop-up was blocked. Allow pop-ups for fitmacros, then try again.';
  }

  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was closed before it finished.';
  }

  if (code === 'auth/operation-not-supported-in-this-environment') {
    return 'Google sign-in is not supported in this browser window. Open fitmacros in your browser, then try again.';
  }

  if (code === 'auth/web-storage-unsupported') {
    return 'Google sign-in needs browser storage. Enable cookies/site storage for fitmacros, then try again.';
  }

  if (code === 'auth/network-request-failed') {
    return 'Network connection failed during Google sign-in. Check your connection and try again.';
  }

  if (code === 'auth/native-google-plugin-unavailable') {
    return 'Google sign-in for the mobile app is not available in this build yet.';
  }

  if (code === 'auth/native-google-missing-token') {
    return 'Mobile Google sign-in did not return the token Firebase needs. Verify the native Google setup, then try again.';
  }

  if (code === 'auth/native-google-timeout') {
    return 'Mobile Google sign-in took too long to respond after the Google verification step. Try again from the mobile app.';
  }

  if (code === 'auth/native-google-firebase-timeout') {
    return 'Google verified your account, but Firebase did not finish signing in. Try again from the mobile app.';
  }

  if (code === 'auth/native-google-cancelled') {
    return 'Google sign-in was cancelled before it finished.';
  }

  if (code.startsWith('auth/native-google')) {
    return 'Mobile Google sign-in could not finish. Verify the Firebase iOS/Android setup, then try again.';
  }

  if (code === 'auth/unauthorized-domain') {
    return 'Google sign-in is not authorized for this domain yet. Verify the Firebase authorized-domain setup.';
  }

  return 'Unable to sign in with Google right now.';
}

function getFacebookAuthErrorMessage(error) {
  const code = String(error?.code || '');

  if (code === 'auth/native-facebook-unavailable') {
    return 'Facebook sign-in is not ready in the mobile app yet. Continue with Google for native access.';
  }

  if (code === 'auth/operation-not-allowed') {
    return 'Facebook sign-in is not configured yet. Enable Facebook in Firebase and Meta, then try again.';
  }

  if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
    return 'Facebook sign-in was blocked. Allow popups for fitmacros, then try again.';
  }

  if (code === 'auth/popup-closed-by-user') {
    return 'Facebook sign-in was closed before it finished.';
  }

  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with this email. Sign in with the original method for this account.';
  }

  if (code === 'auth/network-request-failed') {
    return 'Network connection failed during Facebook sign-in. Check your connection and try again.';
  }

  return 'Unable to sign in with Facebook right now.';
}


function getRetryAfterSeconds(error) {
  return Math.max(
    0,
    Math.ceil(
      Number(error?.retryAfterSeconds || 0) ||
        Number(error?.retryAfterMs || 0) / 1000 ||
        0
    )
  );
}

function formatRetryAfterCountdown(totalSeconds = 0) {
  const seconds = Math.max(1, Number(totalSeconds || 0));
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = String(seconds % 60).padStart(2, '0');

  return `${minutesPart}:${secondsPart}`;
}


function getEmailLinkAuthErrorMessage(error) {
  const code = String(error?.code || '');

  if (code === 'rate_limit_exceeded') {
    const retryAfterSeconds = getRetryAfterSeconds(error);
    return retryAfterSeconds > 0
      ? `Please wait ${formatRetryAfterCountdown(retryAfterSeconds)} before requesting another email sign-in link.`
      : 'Please wait a moment before requesting another email sign-in link.';
  }

  if (code === 'auth/invalid-email') {
    return 'Enter a valid email address to continue.';
  }

  if (code === 'auth/native-email-link-unavailable') {
    return 'Email magic links are not ready in the mobile app yet. Continue with Google for native access.';
  }

  if (code === 'auth/operation-not-allowed') {
    return 'Email sign-in is not configured yet. Enable email link sign-in in Firebase, then try again.';
  }

  if (code === 'auth/invalid-action-code' || code === 'auth/expired-action-code') {
    return 'This email sign-in link has expired. Send yourself a new link to continue.';
  }

  if (code === 'auth/network-request-failed') {
    return 'Network connection failed during email sign-in. Check your connection and try again.';
  }

  return 'Unable to continue with email right now.';
}

function normalizeEmailInput(email) {
  return String(email || '').trim();
}

function isValidEmailInput(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


async function resolveAdminClaimsSafely(user, reportContext = {}) {
  try {
    return {
      claims: await resolveAdminClaimsForUser(user, reportContext),
      status: 'loaded',
    };
  } catch (error) {
    reportError(error, {
      area: 'auth',
      action: 'resolve_admin_claims',
      ...reportContext,
    });

    return {
      claims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
      status: 'failed',
    };
  }
}

export const useAuthStore = create((set, get) => ({
  user: null,
  authLoading: true,
  authReady: false,
  authError: '',
  googleLoginInProgress: false,
  facebookLoginInProgress: false,
  emailLinkStatus: 'idle',
  emailLinkEmail: '',
  emailLinkRetryAfterSeconds: 0,
  pendingEmailLinkUrl: '',
  authProviderInProgress: '',
  authLastProvider: '',
  authLoginHandoffActive: false,
  adminClaims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
  adminClaimsStatus: 'idle',
  adminPlanSimulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
  adminPremiumOverrideEnabled: false,
  authBootstrapProfile: null,
  authBootstrapWasCreated: false,
  authBootstrapStatus: 'idle',

  clearAuthError: () =>
    safeSetStoreState(
      set,
      {
        authError: '',
      },
      {
        storeName: 'authStore',
        actionName: 'clear_auth_error',
      }
    ),

  clearAuthLoginHandoff: () =>
    safeSetStoreState(
      set,
      {
        googleLoginInProgress: false,
        facebookLoginInProgress: false,
        emailLinkStatus: 'idle',
        authProviderInProgress: '',
        authLoginHandoffActive: false,
      },
      {
        storeName: 'authStore',
        actionName: 'clear_auth_login_handoff',
      }
    ),

  resolveCurrentAuthProvider: (user, fallback = AUTH_PROVIDER_IDS.UNKNOWN) => {
    const state = get();
    const stateProviderCandidate = state.authProviderInProgress || state.authLastProvider;

    if (stateProviderCandidate) {
      return normalizeAuthProviderId(stateProviderCandidate, fallback);
    }

    return resolveFirebaseUserPrimaryProvider(user, fallback);
  },

  initAuth: () => {
    let disposed = false;
    let redirectResolutionComplete = false;
    let latestObservedUser = null;
    let hasObservedAuthState = false;

    const isNativeGuestAuthReadyFallbackEnabled = () => {
      const protocol = String(globalThis.location?.protocol || '').toLowerCase();

      return protocol === 'capacitor:' || protocol === 'ionic:';
    };

    const scheduleNativeGuestAuthReadyFallback = () => {
      if (!isNativeGuestAuthReadyFallbackEnabled()) {
        return;
      }

      globalThis.setTimeout?.(() => {
        const currentState = get();

        if (
          disposed ||
          hasObservedAuthState ||
          currentState.authReady ||
          currentState.user
        ) {
          return;
        }

        clearAnalyticsUserContext();

        safeSetStoreState(
          set,
          {
            user: null,
            authLoading: false,
            authReady: true,
            authError: currentState.authError || '',
            googleLoginInProgress: false,
            facebookLoginInProgress: false,
            emailLinkStatus: currentState.emailLinkStatus === 'needs_email'
              ? 'needs_email'
              : 'idle',
            emailLinkEmail: currentState.emailLinkEmail || '',
            authProviderInProgress: currentState.emailLinkStatus === 'needs_email'
              ? AUTH_PROVIDER_IDS.EMAIL_LINK
              : '',
            authLastProvider: currentState.emailLinkStatus === 'needs_email'
              ? AUTH_PROVIDER_IDS.EMAIL_LINK
              : '',
            authLoginHandoffActive: false,
            adminClaims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
            adminClaimsStatus: 'idle',
            adminPlanSimulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
            adminPremiumOverrideEnabled: false,
            authBootstrapProfile: null,
            authBootstrapWasCreated: false,
            authBootstrapStatus: 'idle',
          },
          {
            storeName: 'authStore',
            actionName: 'init_auth_native_guest_ready_timeout',
          }
        );

        trackEvent(analyticsEvents.authInitialized, {
          authenticated: false,
          fallback: 'native_guest_ready_timeout',
        });
      }, 5000);
    };

    const syncResolvedAuthState = async (user) => {
      try {
        emitStoreEvent(storeEvents.authUserChanged, {
          user: user || null,
          uid: user?.uid || null,
        });

        if (user) {
          const isPopupLoginHandoff = Boolean(
            get().googleLoginInProgress ||
              get().facebookLoginInProgress ||
              get().emailLinkStatus === 'completing'
          );
          const currentProvider = get().resolveCurrentAuthProvider(user);

          safeSetStoreState(
            set,
            {
              user,
              authLoading: true,
              authError: '',
              authLoginHandoffActive:
                get().authLoginHandoffActive || isPopupLoginHandoff,
              adminClaims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
              adminClaimsStatus: 'loading',
              adminPlanSimulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
            adminPremiumOverrideEnabled: false,
              authBootstrapProfile: null,
              authBootstrapWasCreated: false,
              authBootstrapStatus: 'loading',
            },
            {
              storeName: 'authStore',
              actionName: 'init_auth_user_observed',
            }
          );

          const { profile, wasCreated } = await ensureUserProfileBootstrap(user);
          const adminClaimsResult = await resolveAdminClaimsSafely(user, {
            uid: user.uid,
          });
          setAnalyticsUserContext({
            userId: user.uid,
          });

          if (wasCreated) {
            trackEvent(analyticsEvents.signupCompleted, {
              provider: currentProvider,
            });
          }

          if (disposed) {
            return;
          }

          safeSetStoreState(
            set,
            {
              user,
              authLoading: false,
              authReady: true,
              authError: '',
              googleLoginInProgress: false,
              facebookLoginInProgress: false,
              emailLinkStatus: 'idle',
              emailLinkEmail: '',
              emailLinkRetryAfterSeconds: 0,
              authProviderInProgress: '',
              authLastProvider: currentProvider,
              adminClaims: adminClaimsResult.claims,
              adminClaimsStatus: adminClaimsResult.status,
              adminPlanSimulationMode: resolveInitialAdminPlanSimulationMode(adminClaimsResult.claims?.admin),
              adminPremiumOverrideEnabled: isAdminPremiumSimulationMode(resolveInitialAdminPlanSimulationMode(adminClaimsResult.claims?.admin)),
              authBootstrapProfile: profile || null,
              authBootstrapWasCreated: Boolean(wasCreated),
              authBootstrapStatus: 'loaded',
            },
            {
              storeName: 'authStore',
              actionName: 'init_auth_success',
            }
          );
        } else {
          clearAnalyticsUserContext();

          if (disposed) {
            return;
          }

          safeSetStoreState(
            set,
            {
              user: null,
              authLoading: false,
              authReady: true,
              authError: get().authError || '',
              googleLoginInProgress: false,
              facebookLoginInProgress: false,
              emailLinkStatus: get().emailLinkStatus === 'needs_email'
                ? 'needs_email'
                : 'idle',
              emailLinkEmail: get().emailLinkEmail || '',
              authProviderInProgress: get().emailLinkStatus === 'needs_email'
                ? AUTH_PROVIDER_IDS.EMAIL_LINK
                : '',
              authLastProvider: get().emailLinkStatus === 'needs_email'
                ? AUTH_PROVIDER_IDS.EMAIL_LINK
                : '',
              authLoginHandoffActive: false,
              adminClaims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
              adminClaimsStatus: 'idle',
              adminPlanSimulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
            adminPremiumOverrideEnabled: false,
              authBootstrapProfile: null,
              authBootstrapWasCreated: false,
              authBootstrapStatus: 'idle',
            },
            {
              storeName: 'authStore',
              actionName: 'init_auth_success',
            }
          );
        }

        trackEvent(analyticsEvents.authInitialized, {
          authenticated: Boolean(user),
        });
      } catch (error) {
        reportError(error, {
          area: 'auth',
          action: 'init_auth',
        });

        if (disposed) {
          return;
        }

        safeSetStoreState(
          set,
          {
            user: user || null,
            authLoading: false,
            authReady: true,
            authError: 'Unable to finish authentication setup right now.',
            googleLoginInProgress: false,
            facebookLoginInProgress: false,
            emailLinkStatus: get().authProviderInProgress === AUTH_PROVIDER_IDS.EMAIL_LINK
              ? 'failed'
              : get().emailLinkStatus,
            authProviderInProgress: '',
            authLoginHandoffActive: false,
            adminClaims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
            adminClaimsStatus: user ? 'failed' : 'idle',
            adminPlanSimulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
            adminPremiumOverrideEnabled: false,
            authBootstrapProfile: null,
            authBootstrapWasCreated: false,
            authBootstrapStatus: user ? 'failed' : 'idle',
          },
          {
            storeName: 'authStore',
            actionName: 'init_auth_failure',
          }
        );
      }
    };

    const finalizeRedirectResolution = () => {
      redirectResolutionComplete = true;

      if (hasObservedAuthState) {
        void syncResolvedAuthState(latestObservedUser);
      }
    };

    const resolveInitialAuthIntent = async () => {
      if (isCurrentEmailSignInLink()) {
        safeSetStoreState(
          set,
          {
            authError: '',
            emailLinkStatus: 'completing',
            authProviderInProgress: AUTH_PROVIDER_IDS.EMAIL_LINK,
            authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
          },
          {
            storeName: 'authStore',
            actionName: 'email_link_initial_complete_state',
          }
        );
      }

      const emailLinkResult = await completePendingEmailLinkSignIn();

      if (emailLinkResult?.needsEmail) {
        safeSetStoreState(
          set,
          {
            authError: '',
            emailLinkStatus: 'needs_email',
            emailLinkEmail: '',
            authProviderInProgress: AUTH_PROVIDER_IDS.EMAIL_LINK,
            authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
          },
          {
            storeName: 'authStore',
            actionName: 'email_link_needs_email_state',
          }
        );

        return emailLinkResult;
      }

      if (emailLinkResult?.user) {
        return {
          ...emailLinkResult,
          provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
        };
      }

      return resolveGoogleRedirectSignInResult();
    };

    scheduleNativeGuestAuthReadyFallback();

    void resolveInitialAuthIntent()
      .then((result) => {
        if (result?.needsEmail) {
          return;
        }

        if (result?.completedWithoutUser) {
          safeSetStoreState(
            set,
            {
              authError:
                'Google sign-in did not complete in this browser. Please try again. If it still fails, test another browser or verify the Firebase auth-domain redirect setup.',
              authProviderInProgress: '',
            },
            {
              storeName: 'authStore',
              actionName: 'redirect_result_missing_user_state',
            }
          );

          trackEvent(analyticsEvents.loginFailed, {
            provider: AUTH_PROVIDER_IDS.GOOGLE,
            method: 'redirect',
            reason: 'redirect_completed_without_user',
          });

          return;
        }

        if (!result?.user) {
          return;
        }

        latestObservedUser = result.user;
        hasObservedAuthState = true;

        const resultProvider = normalizeAuthProviderId(
          result.provider,
          AUTH_PROVIDER_IDS.GOOGLE
        );
        const resultMethod = result.mode === 'email_link' ? 'email_link' : 'redirect';

        safeSetStoreState(
          set,
          {
            emailLinkStatus: resultProvider === AUTH_PROVIDER_IDS.EMAIL_LINK
              ? 'completing'
              : get().emailLinkStatus,
            emailLinkEmail: result.email || get().emailLinkEmail || '',
            authProviderInProgress: resultProvider,
            authLastProvider: resultProvider,
          },
          {
            storeName: 'authStore',
            actionName: 'initial_auth_result_provider_state',
          }
        );

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: resultProvider,
          method: resultMethod,
        });
      })
      .catch((error) => {
        reportError(error, {
          area: 'auth',
          action: 'resolve_initial_auth_result',
        });

        if (disposed) {
          return;
        }

        const failedProvider = get().authLastProvider === AUTH_PROVIDER_IDS.EMAIL_LINK
          ? AUTH_PROVIDER_IDS.EMAIL_LINK
          : AUTH_PROVIDER_IDS.GOOGLE;

        safeSetStoreState(
          set,
          {
            authError: failedProvider === AUTH_PROVIDER_IDS.EMAIL_LINK
              ? getEmailLinkAuthErrorMessage(error)
              : 'Unable to finish sign-in right now.',
            googleLoginInProgress: false,
            facebookLoginInProgress: false,
            emailLinkStatus: failedProvider === AUTH_PROVIDER_IDS.EMAIL_LINK
              ? 'failed'
              : get().emailLinkStatus,
            authProviderInProgress: '',
            authLoginHandoffActive: false,
          },
          {
            storeName: 'authStore',
            actionName: 'redirect_result_failure_state',
          }
        );

        trackEvent(analyticsEvents.loginFailed, {
          provider: failedProvider,
          method: failedProvider === AUTH_PROVIDER_IDS.EMAIL_LINK ? 'email_link' : 'redirect',
        });
      })
      .finally(() => {
        if (disposed) {
          return;
        }

        finalizeRedirectResolution();
      });

    const unsubscribe = observeAuthState((user) => {
      latestObservedUser = user || null;
      hasObservedAuthState = true;

      if (!redirectResolutionComplete) {
        return;
      }

      void syncResolvedAuthState(user || null);
    });

    return () => {
      disposed = true;

      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  },

  refreshAdminClaims: async (options = {}) => {
    const user = get().user;

    if (!user) {
      safeSetStoreState(
        set,
        {
          adminClaims: { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} },
          adminClaimsStatus: 'idle',
          adminPlanSimulationMode: ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
          adminPremiumOverrideEnabled: false,
        },
        {
          storeName: 'authStore',
          actionName: 'refresh_admin_claims_no_user',
        }
      );

      return { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} };
    }

    safeSetStoreState(
      set,
      {
        adminClaimsStatus: 'loading',
      },
      {
        storeName: 'authStore',
        actionName: 'refresh_admin_claims_start',
      }
    );

    const result = await resolveAdminClaimsSafely(user, {
      uid: user.uid,
      forceRefresh: options.forceRefresh !== false,
    });

    safeSetStoreState(
      set,
      {
        adminClaims: result.claims,
        adminClaimsStatus: result.status,
        adminPlanSimulationMode: result.claims?.admin
          ? resolveInitialAdminPlanSimulationMode(true)
          : ADMIN_PLAN_SIMULATION_MODES.ACTUAL,
        adminPremiumOverrideEnabled: result.claims?.admin
          ? isAdminPremiumSimulationMode(resolveInitialAdminPlanSimulationMode(true))
          : false,
      },
      {
        storeName: 'authStore',
        actionName: 'refresh_admin_claims_complete',
      }
    );

    return result.claims;
  },

  setAdminPlanSimulationMode: (mode) => {
    const adminClaims = get().adminClaims || { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} };
    const nextMode = adminClaims?.admin
      ? normalizeAdminPlanSimulationMode(mode)
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
    const nextPremiumOverrideEnabled = isAdminPremiumSimulationMode(nextMode);

    if (adminClaims?.admin) {
      writeStoredAdminPlanSimulationMode(nextMode);
    } else {
      clearStoredAdminPlanSimulationMode();
    }

    safeSetStoreState(
      set,
      {
        adminPlanSimulationMode: nextMode,
        adminPremiumOverrideEnabled: nextPremiumOverrideEnabled,
      },
      {
        storeName: 'authStore',
        actionName: 'set_admin_plan_simulation_mode',
      }
    );

    return nextMode;
  },

  setAdminPremiumOverrideEnabled: (enabled) => {
    const currentState = get();
    const nextMode = enabled
      ? ADMIN_PLAN_SIMULATION_MODES.PREMIUM
      : ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
    currentState.setAdminPlanSimulationMode(nextMode);
    return Boolean(enabled && currentState.adminClaims?.admin);
  },

  toggleAdminPremiumOverride: () => {
    const currentState = get();
    return currentState.setAdminPremiumOverrideEnabled(!currentState.adminPremiumOverrideEnabled);
  },

  loginWithGoogle: async () => {
    const preferredMethod = getPreferredGoogleSignInMethod();

    trackEvent(analyticsEvents.loginStarted, {
      provider: AUTH_PROVIDER_IDS.GOOGLE,
      method: preferredMethod,
    });

    safeSetStoreState(
      set,
      {
        authError: '',
        googleLoginInProgress: preferredMethod === 'popup' || preferredMethod === 'native',
        facebookLoginInProgress: false,
        emailLinkStatus: 'idle',
        authProviderInProgress: AUTH_PROVIDER_IDS.GOOGLE,
        authLastProvider: AUTH_PROVIDER_IDS.GOOGLE,
        authLoginHandoffActive: false,
        authBootstrapProfile: null,
        authBootstrapWasCreated: false,
        authBootstrapStatus: 'idle',
      },
      {
        storeName: 'authStore',
        actionName: 'login_start_state',
      }
    );

    try {
      const result = await signInWithGoogle();

      if (result?.mode === 'popup' || result?.mode === 'native') {
        const currentState = get();
        const resultUserId = result.user?.uid || '';
        const bootstrapAlreadyResolved = Boolean(
          resultUserId &&
            currentState.user?.uid === resultUserId &&
            currentState.authReady &&
            !currentState.authLoading &&
            currentState.authBootstrapProfile
        );

        if (resultUserId && !bootstrapAlreadyResolved) {
          safeSetStoreState(
            set,
            {
              authLoginHandoffActive: true,
            },
            {
              storeName: 'authStore',
              actionName: 'login_provider_handoff_state',
            }
          );
        }
        trackEvent(analyticsEvents.loginSucceeded, {
          provider: AUTH_PROVIDER_IDS.GOOGLE,
          method: result.mode,
        });
      }

      safeSetStoreState(
        set,
        {
          googleLoginInProgress: false,
          facebookLoginInProgress: false,
          emailLinkStatus: 'idle',
          emailLinkEmail: '',
          emailLinkRetryAfterSeconds: 0,
          authProviderInProgress: '',
        },
        {
          storeName: 'authStore',
          actionName: 'login_complete_state',
        }
      );

      return result;
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: 'login_with_google',
      });

      safeSetStoreState(
        set,
        {
          authError: getGoogleAuthErrorMessage(error),
          googleLoginInProgress: false,
          facebookLoginInProgress: false,
          emailLinkStatus: 'idle',
          emailLinkEmail: '',
          emailLinkRetryAfterSeconds: 0,
          authProviderInProgress: '',
          authLoginHandoffActive: false,
        },
        {
          storeName: 'authStore',
          actionName: 'login_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: AUTH_PROVIDER_IDS.GOOGLE,
        method: preferredMethod,
      });

      throw error;
    }
  },

  loginWithFacebook: async () => {
    trackEvent(analyticsEvents.loginStarted, {
      provider: AUTH_PROVIDER_IDS.FACEBOOK,
      method: 'popup',
    });

    safeSetStoreState(
      set,
      {
        authError: '',
        facebookLoginInProgress: true,
        emailLinkStatus: 'idle',
        authProviderInProgress: AUTH_PROVIDER_IDS.FACEBOOK,
        authLastProvider: AUTH_PROVIDER_IDS.FACEBOOK,
        authLoginHandoffActive: false,
        authBootstrapProfile: null,
        authBootstrapWasCreated: false,
        authBootstrapStatus: 'idle',
      },
      {
        storeName: 'authStore',
        actionName: 'facebook_login_start_state',
      }
    );

    try {
      const result = await signInWithFacebook();

      if (result?.mode === 'popup' || result?.mode === 'native') {
        const currentState = get();
        const resultUserId = result.user?.uid || '';
        const bootstrapAlreadyResolved = Boolean(
          resultUserId &&
            currentState.user?.uid === resultUserId &&
            currentState.authReady &&
            !currentState.authLoading &&
            currentState.authBootstrapProfile
        );

        if (resultUserId && !bootstrapAlreadyResolved) {
          safeSetStoreState(
            set,
            {
              authLoginHandoffActive: true,
            },
            {
              storeName: 'authStore',
              actionName: 'facebook_login_popup_handoff_state',
            }
          );
        }

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: AUTH_PROVIDER_IDS.FACEBOOK,
          method: 'popup',
        });
      }

      safeSetStoreState(
        set,
        {
          facebookLoginInProgress: false,
          authProviderInProgress: '',
        },
        {
          storeName: 'authStore',
          actionName: 'facebook_login_complete_state',
        }
      );

      return result;
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: 'login_with_facebook',
      });

      safeSetStoreState(
        set,
        {
          authError: getFacebookAuthErrorMessage(error),
          facebookLoginInProgress: false,
          authProviderInProgress: '',
          authLoginHandoffActive: false,
        },
        {
          storeName: 'authStore',
          actionName: 'facebook_login_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: AUTH_PROVIDER_IDS.FACEBOOK,
        method: 'popup',
        reason: error?.code || 'unknown',
      });

      throw error;
    }
  },


  completeEmailLinkFromUrl: async (link) => {
    const trustedLink = String(link || '').trim();

    if (!trustedLink || !isCurrentEmailSignInLink(trustedLink)) {
      return null;
    }

    safeSetStoreState(
      set,
      {
        authError: '',
        emailLinkStatus: 'completing',
        pendingEmailLinkUrl: trustedLink,
        authProviderInProgress: AUTH_PROVIDER_IDS.EMAIL_LINK,
        authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
        authLoginHandoffActive: true,
      },
      {
        storeName: 'authStore',
        actionName: 'native_email_link_opened',
      }
    );

    const result = await completePendingEmailLinkSignIn(trustedLink);

    if (result?.needsEmail) {
      safeSetStoreState(
        set,
        {
          emailLinkStatus: 'needs_email',
          pendingEmailLinkUrl: trustedLink,
          authProviderInProgress: AUTH_PROVIDER_IDS.EMAIL_LINK,
          authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
          authLoginHandoffActive: false,
        },
        {
          storeName: 'authStore',
          actionName: 'native_email_link_needs_email',
        }
      );

      return result;
    }

    if (result?.user) {
      trackEvent(analyticsEvents.loginSucceeded, {
        provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
        method: 'native_app_link',
      });

      safeSetStoreState(
        set,
        {
          emailLinkStatus: 'idle',
          emailLinkEmail: result.email || '',
          emailLinkRetryAfterSeconds: 0,
          pendingEmailLinkUrl: '',
          authProviderInProgress: '',
          authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
          authLoginHandoffActive: true,
        },
        {
          storeName: 'authStore',
          actionName: 'native_email_link_complete',
        }
      );
    }

    return result;
  },


  loginWithEmailLink: async (email) => {
    const normalizedEmail = normalizeEmailInput(email);
    const pendingEmailLinkUrl = get().pendingEmailLinkUrl || '';
    const isCompletingLink = isCurrentEmailSignInLink(pendingEmailLinkUrl || undefined);
    const method = isCompletingLink ? 'email_link_complete' : 'email_link_send';

    if (!isValidEmailInput(normalizedEmail)) {
      safeSetStoreState(
        set,
        {
          authError: 'Enter a valid email address to continue.',
          emailLinkStatus: 'failed',
          emailLinkEmail: normalizedEmail,
          emailLinkRetryAfterSeconds: 0,
          authProviderInProgress: '',
          authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_invalid_email_state',
        }
      );

      throw new Error('Invalid email address.');
    }

    trackEvent(analyticsEvents.loginStarted, {
      provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
      method,
    });

    safeSetStoreState(
      set,
      {
        authError: '',
        emailLinkStatus: isCompletingLink ? 'completing' : 'sending',
        emailLinkEmail: normalizedEmail,
        emailLinkRetryAfterSeconds: 0,
        authProviderInProgress: AUTH_PROVIDER_IDS.EMAIL_LINK,
        authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
        authLoginHandoffActive: isCompletingLink,
        authBootstrapProfile: null,
        authBootstrapWasCreated: false,
        authBootstrapStatus: 'idle',
      },
      {
        storeName: 'authStore',
        actionName: 'email_link_start_state',
      }
    );

    try {
      if (isCompletingLink) {
        const result = pendingEmailLinkUrl
          ? await completeEmailLinkSignIn(normalizedEmail, pendingEmailLinkUrl)
          : await completeEmailLinkSignIn(normalizedEmail);

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
          method: 'email_link',
        });

        safeSetStoreState(
          set,
          {
            emailLinkStatus: 'idle',
            emailLinkRetryAfterSeconds: 0,
            pendingEmailLinkUrl: '',
            authProviderInProgress: '',
            authLoginHandoffActive: true,
          },
          {
            storeName: 'authStore',
            actionName: 'email_link_complete_state',
          }
        );

        return result;
      }

      const result = await sendEmailSignInLink(normalizedEmail);

      safeSetStoreState(
        set,
        {
          emailLinkStatus: 'sent',
          emailLinkEmail: normalizedEmail,
          emailLinkRetryAfterSeconds: 0,
          authProviderInProgress: '',
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_sent_state',
        }
      );

      return result;
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: isCompletingLink
          ? 'complete_email_link_sign_in'
          : 'send_email_link_sign_in',
      });

      safeSetStoreState(
        set,
        {
          authError: getEmailLinkAuthErrorMessage(error),
          emailLinkStatus: 'failed',
          emailLinkEmail: normalizedEmail,
          emailLinkRetryAfterSeconds: getRetryAfterSeconds(error),
          authProviderInProgress: '',
          authLoginHandoffActive: false,
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
        method,
        reason: error?.code || 'unknown',
      });

      throw error;
    }
  },

  logout: async () => {
    trackEvent(analyticsEvents.logoutStarted);

    try {
      emitStoreEvent(storeEvents.authLogoutStarted);

      await signOutUser();
      clearAnalyticsUserContext();

      safeSetStoreState(
        set,
        {
          user: null,
          authLoading: false,
          authReady: true,
          authError: '',
          googleLoginInProgress: false,
          facebookLoginInProgress: false,
          emailLinkStatus: 'idle',
          emailLinkEmail: '',
          emailLinkRetryAfterSeconds: 0,
          authProviderInProgress: '',
          authLastProvider: '',
          authLoginHandoffActive: false,
          authBootstrapProfile: null,
          authBootstrapWasCreated: false,
          authBootstrapStatus: 'idle',
        },
        {
          storeName: 'authStore',
          actionName: 'logout_success_state',
        }
      );

      trackEvent(analyticsEvents.logoutSucceeded);
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: 'logout',
      });

      safeSetStoreState(
        set,
        {
          authError: 'Unable to sign out right now.',
        },
        {
          storeName: 'authStore',
          actionName: 'logout_failure_state',
        }
      );

      trackEvent(analyticsEvents.logoutFailed);
      throw error;
    }
  },
}));

// FILE: /src/stores/authStore.js
