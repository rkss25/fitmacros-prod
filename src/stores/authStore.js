import { create } from 'zustand';
import {
  completeEmailSignInLink,
  getPreferredGoogleSignInMethod,
  observeAuthState,
  resolveGoogleRedirectSignInResult,
  sendEmailSignInLink,
  signInWithFacebook,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase/auth';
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
  facebookLoginInProgress: false,
  emailLoginInProgress: false,
  emailLinkSentTo: '',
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
        facebookLoginInProgress: false,
        emailLoginInProgress: false,
        authLoginHandoffActive: false,
      },
      {
        storeName: 'authStore',
        actionName: 'clear_auth_login_handoff',
      }
    ),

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
              provider: 'google',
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
              emailLoginInProgress: false,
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
            facebookLoginInProgress: false,
            emailLoginInProgress: false,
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
                `${result.provider === 'facebook' ? 'Facebook' : 'Google'} sign-in did not complete in this browser. Please try again. If it still fails, test another browser or verify the Firebase auth-domain redirect setup.`,
            },
            {
              storeName: 'authStore',
              actionName: 'redirect_result_missing_user_state',
            }
          );

          trackEvent(analyticsEvents.loginFailed, {
            provider: result.provider || 'google',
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
          provider: result.provider || 'google',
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
            facebookLoginInProgress: false,
            emailLoginInProgress: false,
            authLoginHandoffActive: false,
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
        authError: '',
        googleLoginInProgress: preferredMethod === 'popup',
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
          provider: 'google',
          method: 'popup',
        });
      }

      safeSetStoreState(
        set,
        {
          googleLoginInProgress: false,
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
          authLoginHandoffActive: false,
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


  loginWithFacebook: async () => {
    trackEvent(analyticsEvents.loginStarted, {
      provider: 'facebook',
      method: 'popup',
    });

    safeSetStoreState(
      set,
      {
        authError: '',
        facebookLoginInProgress: true,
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
              actionName: 'facebook_login_popup_handoff_state',
            }
          );
        }

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: 'facebook',
          method: 'popup',
        });
      }

      safeSetStoreState(
        set,
        {
          facebookLoginInProgress: false,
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
          authError: 'Unable to sign in with Facebook right now.',
          facebookLoginInProgress: false,
          authLoginHandoffActive: false,
        },
        {
          storeName: 'authStore',
          actionName: 'facebook_login_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: 'facebook',
        method: 'popup',
      });

      throw error;
    }
  },

  sendEmailLoginLink: async (email) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();

    trackEvent(analyticsEvents.loginStarted, {
      provider: 'email',
      method: 'magic_link_send',
    });

    safeSetStoreState(
      set,
      {
        authError: '',
        emailLoginInProgress: true,
        emailLinkSentTo: '',
      },
      {
        storeName: 'authStore',
        actionName: 'email_link_send_start_state',
      }
    );

    try {
      const result = await sendEmailSignInLink(normalizedEmail);

      safeSetStoreState(
        set,
        {
          emailLoginInProgress: false,
          emailLinkSentTo: result.email || normalizedEmail,
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_send_success_state',
        }
      );

      return result;
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: 'send_email_login_link',
      });

      safeSetStoreState(
        set,
        {
          authError: 'Unable to send the sign-in link right now.',
          emailLoginInProgress: false,
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_send_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: 'email',
        method: 'magic_link_send',
      });

      throw error;
    }
  },

  completeEmailLoginLink: async (email) => {
    trackEvent(analyticsEvents.loginStarted, {
      provider: 'email',
      method: 'magic_link_complete',
    });

    safeSetStoreState(
      set,
      {
        authError: '',
        emailLoginInProgress: true,
        authLoginHandoffActive: false,
      },
      {
        storeName: 'authStore',
        actionName: 'email_link_complete_start_state',
      }
    );

    try {
      const result = await completeEmailSignInLink(email);

      if (result?.requiresEmail) {
        safeSetStoreState(
          set,
          {
            emailLoginInProgress: false,
          },
          {
            storeName: 'authStore',
            actionName: 'email_link_complete_requires_email_state',
          }
        );

        return result;
      }

      if (result?.user) {
        safeSetStoreState(
          set,
          {
            authLoginHandoffActive: true,
            emailLinkSentTo: '',
          },
          {
            storeName: 'authStore',
            actionName: 'email_link_complete_handoff_state',
          }
        );

        trackEvent(analyticsEvents.loginSucceeded, {
          provider: 'email',
          method: 'magic_link_complete',
        });
      }

      safeSetStoreState(
        set,
        {
          emailLoginInProgress: false,
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_complete_success_state',
        }
      );

      return result;
    } catch (error) {
      reportError(error, {
        area: 'auth',
        action: 'complete_email_login_link',
      });

      safeSetStoreState(
        set,
        {
          authError: 'Unable to finish email sign-in right now.',
          emailLoginInProgress: false,
          authLoginHandoffActive: false,
        },
        {
          storeName: 'authStore',
          actionName: 'email_link_complete_failure_state',
        }
      );

      trackEvent(analyticsEvents.loginFailed, {
        provider: 'email',
        method: 'magic_link_complete',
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
