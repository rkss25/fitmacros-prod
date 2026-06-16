import { create } from 'zustand';
import {
  getPreferredGoogleSignInMethod,
  observeAuthState,
  resolveGoogleRedirectSignInResult,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase/auth';
import {
  AUTH_PROVIDER_IDS,
  normalizeAuthProviderId,
  resolveFirebaseUserPrimaryProvider,
} from '../lib/firebase/authProviders';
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

export const useAuthStore = create((set, get) => ({
  user: null,
  authLoading: true,
  authReady: false,
  authError: '',
  googleLoginInProgress: false,
  authProviderInProgress: '',
  authLastProvider: '',
  authLoginHandoffActive: false,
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

    const syncResolvedAuthState = async (user) => {
      try {
        emitStoreEvent(storeEvents.authUserChanged, {
          user: user || null,
          uid: user?.uid || null,
        });

        if (user) {
          const isPopupLoginHandoff = Boolean(get().googleLoginInProgress);
          const currentProvider = get().resolveCurrentAuthProvider(user);

          safeSetStoreState(
            set,
            {
              user,
              authLoading: true,
              authError: '',
              authLoginHandoffActive:
                get().authLoginHandoffActive || isPopupLoginHandoff,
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
              authProviderInProgress: '',
              authLastProvider: currentProvider,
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
              authProviderInProgress: '',
              authLastProvider: '',
              authLoginHandoffActive: false,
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
            authProviderInProgress: '',
            authLoginHandoffActive: false,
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

    void resolveGoogleRedirectSignInResult()
      .then((result) => {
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

        safeSetStoreState(
          set,
          {
            authProviderInProgress: AUTH_PROVIDER_IDS.GOOGLE,
            authLastProvider: AUTH_PROVIDER_IDS.GOOGLE,
          },
          {
            storeName: 'authStore',
            actionName: 'redirect_result_provider_state',
          }
        );

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: AUTH_PROVIDER_IDS.GOOGLE,
          method: 'redirect',
        });
      })
      .catch((error) => {
        reportError(error, {
          area: 'auth',
          action: 'resolve_google_redirect_result',
        });

        if (disposed) {
          return;
        }

        safeSetStoreState(
          set,
          {
            authError: 'Unable to finish Google sign-in right now.',
            googleLoginInProgress: false,
            authProviderInProgress: '',
            authLoginHandoffActive: false,
          },
          {
            storeName: 'authStore',
            actionName: 'redirect_result_failure_state',
          }
        );

        trackEvent(analyticsEvents.loginFailed, {
          provider: AUTH_PROVIDER_IDS.GOOGLE,
          method: 'redirect',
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
        googleLoginInProgress: preferredMethod === 'popup',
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

      if (result?.mode === 'popup') {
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
              actionName: 'login_popup_handoff_state',
            }
          );
        }
        trackEvent(analyticsEvents.loginSucceeded, {
          provider: AUTH_PROVIDER_IDS.GOOGLE,
          method: 'popup',
        });
      }

      safeSetStoreState(
        set,
        {
          googleLoginInProgress: false,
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
          authError: 'Unable to sign in with Google right now.',
          googleLoginInProgress: false,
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
