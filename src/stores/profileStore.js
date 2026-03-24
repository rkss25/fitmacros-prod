import { create } from 'zustand';
import {
  getUserProfile,
  saveUserProfile,
  setUserOnboardingCompleted,
} from '../lib/firebase/profileRepo';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { safeSetStoreState } from '../lib/stores/storeSafety';

export const useProfileStore = create((set) => ({
  profile: null,
  profileLoading: false,
  profileSaving: false,
  profileError: '',

  clearProfileError: () =>
    safeSetStoreState(
      set,
      { profileError: '' },
      {
        storeName: 'profileStore',
        actionName: 'clear_profile_error',
      }
    ),

  loadProfile: async (uid) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { profileLoading: true, profileError: '' },
      {
        storeName: 'profileStore',
        actionName: 'load_profile_start',
      }
    );

    try {
      const profile = await getUserProfile(uid);

      safeSetStoreState(
        set,
        {
          profile,
          profileLoading: false,
          profileError: '',
        },
        {
          storeName: 'profileStore',
          actionName: 'load_profile_success',
        }
      );

      trackEvent(analyticsEvents.profileLoaded, {
        hasProfile: Boolean(profile?.profile),
        onboardingCompleted: Boolean(profile?.onboardingCompleted),
      });

      return profile;
    } catch (error) {
      reportError(error, {
        area: 'profile',
        action: 'load_profile',
      });

      safeSetStoreState(
        set,
        {
          profileLoading: false,
          profileError: getUserFacingNetworkMessage(
            error,
            'Unable to load your profile right now.'
          ),
        },
        {
          storeName: 'profileStore',
          actionName: 'load_profile_failure',
        }
      );

      return null;
    }
  },

  saveProfile: async (uid, profileInput) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { profileSaving: true, profileError: '' },
      {
        storeName: 'profileStore',
        actionName: 'save_profile_start',
      }
    );

    try {
      const savedProfile = await saveUserProfile(uid, profileInput);

      safeSetStoreState(
        set,
        {
          profile: savedProfile,
          profileSaving: false,
          profileError: '',
        },
        {
          storeName: 'profileStore',
          actionName: 'save_profile_success',
        }
      );

      trackEvent(analyticsEvents.profileSaved, {
        goal: savedProfile?.profile?.goal || profileInput?.goal || 'unknown',
        activityLevel:
          savedProfile?.profile?.activityLevel ||
          profileInput?.activityLevel ||
          'unknown',
      });

      return savedProfile;
    } catch (error) {
      reportError(error, {
        area: 'profile',
        action: 'save_profile',
      });

      trackEvent(analyticsEvents.profileSaveFailed, {
        goal: profileInput?.goal || 'unknown',
      });

      safeSetStoreState(
        set,
        {
          profileSaving: false,
          profileError: getUserFacingNetworkMessage(
            error,
            'Unable to save your profile right now.'
          ),
        },
        {
          storeName: 'profileStore',
          actionName: 'save_profile_failure',
        }
      );

      return null;
    }
  },

  completeOnboarding: async (uid, completed = true) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { profileSaving: true, profileError: '' },
      {
        storeName: 'profileStore',
        actionName: 'complete_onboarding_start',
      }
    );

    try {
      const savedProfile = await setUserOnboardingCompleted(uid, completed);

      safeSetStoreState(
        set,
        {
          profile: savedProfile,
          profileSaving: false,
          profileError: '',
        },
        {
          storeName: 'profileStore',
          actionName: 'complete_onboarding_success',
        }
      );

      trackEvent(analyticsEvents.onboardingCompleted, {
        completed: Boolean(completed),
      });

      return savedProfile;
    } catch (error) {
      reportError(error, {
        area: 'profile',
        action: 'complete_onboarding',
      });

      trackEvent(analyticsEvents.onboardingCompletionFailed, {
        completed: Boolean(completed),
      });

      safeSetStoreState(
        set,
        {
          profileSaving: false,
          profileError: getUserFacingNetworkMessage(
            error,
            'Unable to finish onboarding right now.'
          ),
        },
        {
          storeName: 'profileStore',
          actionName: 'complete_onboarding_failure',
        }
      );

      return null;
    }
  },

  setProfileLocal: (profile) =>
    safeSetStoreState(
      set,
      { profile },
      {
        storeName: 'profileStore',
        actionName: 'set_profile_local',
      }
    ),

  clearProfile: () =>
    safeSetStoreState(
      set,
      {
        profile: null,
        profileLoading: false,
        profileSaving: false,
        profileError: '',
      },
      {
        storeName: 'profileStore',
        actionName: 'clear_profile',
      }
    ),
}));
