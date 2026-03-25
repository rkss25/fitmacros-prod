import { create } from 'zustand';
import {
  getPreferredGoogleSignInMethod,
  observeAuthState,
  resolveGoogleRedirectSignInResult,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase/auth';
import { hasPendingGoogleRedirect } from '../lib/firebase/googleAuthFlow';
import { ensureUserProfile } from '../lib/firebase/profileRepo';
import {
  clearAnalyticsUserContext,
  setAnalyticsUserContext,
  trackEvent,
} from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { useBillingStore } from './billingStore';

export const useAuthStore = create((set, get) => ({
  user: null,
  authLoading: true,
  authReady: false,
  authRedirectPending: false,
  authError: '',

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


  initAuth: () => {
    let disposed = false;
    const pendingRedirect = hasPendingGoogleRedirect();

    safeSetStoreState(
      set,
      {
        authLoading: true,
        authRedirectPending: pendingRedirect,
      },
      {
        storeName: 'authStore',
        actionName: 'init_auth_start',
      }
    );
    let redirectResolutionComplete = false;
    let latestObservedUser = null;
    let hasObservedAuthState = false;

    const syncResolvedAuthState = async (user) => {
      const billingStore = useBillingStore.getState();

      try {
        try {
          if (user?.uid) {
            billingStore.startBillingListener(user.uid);
          } else {
            billingStore.stopBillingListener();
          }
        } catch (billingError) {
          reportError(billingError, {
            area: 'billing',
            action: 'sync_billing_listener_with_auth',
          });
        }

        if (user) {
          await ensureUserProfile(user);
          setAnalyticsUserContext({
            userId: user.uid,
          });
        } else {
          clearAnalyticsUserContext();
        }

        if (disposed) {
          return;
        }

        const nextAuthError = user ? '' : get().authError || '';

        safeSetStoreState(
          set,
          {
            user: user || null,
            authLoading: false,
            authReady: true,
            authRedirectPending: false,
            authError: nextAuthError,
          },
          {
            storeName: 'authStore',
            actionName: 'init_auth_success',
          }
        );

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
            authRedirectPending: false,
            authError: 'Unable to finish authentication setup right now.',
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
              authRedirectPending: false,
              authError:
                'Google sign-in did not complete in this browser. Please try again. If it still fails, test another browser or verify the Firebase auth-domain redirect setup.',
            },
            {
              storeName: 'authStore',
              actionName: 'redirect_result_missing_user_state',
            }
          );

          trackEvent(analyticsEvents.loginFailed, {
            provider: 'google',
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

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: 'google',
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
            authLoading: false,
            authRedirectPending: false,
            authError: 'Unable to finish Google sign-in right now.',
          },
          {
            storeName: 'authStore',
            actionName: 'redirect_result_failure_state',
          }
        );

        trackEvent(analyticsEvents.loginFailed, {
          provider: 'google',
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
      provider: 'google',
      method: preferredMethod,
    });

    safeSetStoreState(
      set,
      {
        authLoading: true,
        authRedirectPending: preferredMethod === 'redirect',
        authError: '',
      },
      {
        storeName: 'authStore',
        actionName: 'login_start_state',
      }
    );

    try {
      const result = await signInWithGoogle();

      if (result?.mode === 'popup') {
        trackEvent(analyticsEvents.loginSucceeded, {
          provider: 'google',
          method: 'popup',
        });
      }

      return result;
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: 'login_with_google',
      });

      safeSetStoreState(
        set,
        {
          authLoading: false,
          authRedirectPending: false,
          authError: 'Unable to sign in with Google right now.',
        },
        {
          storeName: 'authStore',
          actionName: 'login_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: 'google',
        method: preferredMethod,
      });

      throw error;
    }
  },

  logout: async () => {
    trackEvent(analyticsEvents.logoutStarted);

    try {
      useBillingStore.getState().stopBillingListener();

      await signOutUser();
      clearAnalyticsUserContext();

      safeSetStoreState(
        set,
        {
          authError: '',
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
