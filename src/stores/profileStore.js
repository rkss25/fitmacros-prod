import { create } from 'zustand';
import {
  getUserProfile,
  saveUserProfile,
  setUserOnboardingCompleted,
  updateUserPhotoURL,
} from '../lib/firebase/profileRepo';
import { getTodayKey } from '../lib/utils/date';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { safeSetStoreState } from '../lib/stores/storeSafety';

function resolveProfileSnapshot(currentProfile, incomingProfile) {
  if (!currentProfile?.onboardingCompleted || incomingProfile?.onboardingCompleted) {
    return incomingProfile;
  }

  if (!incomingProfile) {
    return currentProfile;
  }

  return {
    ...incomingProfile,
    onboardingCompleted: true,
    profile: incomingProfile.profile || currentProfile.profile,
    autoLog: incomingProfile.autoLog || currentProfile.autoLog,
  };
}


async function persistProfileWeightLog(uid, profileInput = {}) {
  const weightKg = Number(
    profileInput.currentWeightKg || profileInput.weightKg || profileInput.currentKg || 0
  );

  if (!uid || !weightKg) {
    return null;
  }

  try {
    const { saveWeightLog } = await import('../lib/firebase/weightLogRepo');
    return await saveWeightLog(uid, {
      dayId: getTodayKey(),
      weightKg,
      source: 'profile',
    });
  } catch (error) {
    reportError(error, {
      area: 'weight_logs',
      action: 'profile_weight_log_save',
    });
    return null;
  }
}

export const useProfileStore = create((set, get) => ({
  profile: null,
  profileLoading: false,
  profileSaving: false,
  profileError: '',
  profileLoadStatus: 'idle',

  clearProfileError: () =>
    safeSetStoreState(
      set,
      { profileError: '' },
      {
        storeName: 'profileStore',
        actionName: 'clear_profile_error',
      }
    ),

  loadProfile: async (uid, options = {}) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { profileLoading: true, profileError: '', profileLoadStatus: 'loading' },
      {
        storeName: 'profileStore',
        actionName: 'load_profile_start',
      }
    );

    try {
      const profile = await getUserProfile(uid);
      const resolvedProfile = resolveProfileSnapshot(get().profile, profile);

      safeSetStoreState(
        set,
        {
          profile: resolvedProfile,
          profileLoading: false,
          profileError: '',
          profileLoadStatus: profile ? 'loaded' : 'missing',
        },
        {
          storeName: 'profileStore',
          actionName: 'load_profile_success',
        }
      );

      trackEvent(analyticsEvents.profileLoaded, {
        hasProfile: Boolean(resolvedProfile?.profile),
        onboardingCompleted: Boolean(resolvedProfile?.onboardingCompleted),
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
          profileError: '',
          profileLoadStatus: 'failed',
        },
        {
          storeName: 'profileStore',
          actionName: 'load_profile_failure',
        }
      );

      if (options?.throwOnError) {
        throw error;
      }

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
      const savedProfile = await saveUserProfile(uid, profileInput, get().profile);
      await persistProfileWeightLog(uid, savedProfile?.profile || profileInput);

      safeSetStoreState(
        set,
        {
          profile: savedProfile,
          profileSaving: false,
          profileError: '',
          profileLoadStatus: 'loaded',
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


  saveProfilePhoto: async (uid, photoURL, profilePhotoFocus = null) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { profileError: '' },
      {
        storeName: 'profileStore',
        actionName: 'save_profile_photo_start',
      }
    );

    try {
      const savedProfile = await updateUserPhotoURL(uid, photoURL, profilePhotoFocus);

      safeSetStoreState(
        set,
        {
          profile: resolveProfileSnapshot(get().profile, savedProfile),
          profileError: '',
          profileLoadStatus: 'loaded',
        },
        {
          storeName: 'profileStore',
          actionName: 'save_profile_photo_success',
        }
      );

      return savedProfile;
    } catch (error) {
      reportError(error, {
        area: 'profile',
        action: 'save_profile_photo',
      });

      safeSetStoreState(
        set,
        {
          profileError: getUserFacingNetworkMessage(
            error,
            'Unable to save your profile photo right now.'
          ),
        },
        {
          storeName: 'profileStore',
          actionName: 'save_profile_photo_failure',
        }
      );

      return null;
    }
  },

  completeOnboarding: async (
    uid,
    completed = true,
    metadata = {},
    options = {}
  ) => {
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
      const savedProfile = await setUserOnboardingCompleted(
        uid,
        completed,
        get().profile,
        metadata
      );
      const shouldHydrateLocalProfile = options?.hydrateLocalProfile !== false;

      safeSetStoreState(
        set,
        shouldHydrateLocalProfile
          ? {
              profile: savedProfile,
              profileSaving: false,
              profileError: '',
              profileLoadStatus: 'loaded',
            }
          : {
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
      { profile: resolveProfileSnapshot(get().profile, profile) },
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
        profileLoadStatus: 'idle',
      },
      {
        storeName: 'profileStore',
        actionName: 'clear_profile',
      }
    ),
}));
