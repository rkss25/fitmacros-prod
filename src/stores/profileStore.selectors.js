import { useSyncExternalStore } from 'react';

import { useProfileStore } from './profileStore';

const EMPTY_PROFILE = Object.freeze({});

export function selectProfileRecord() {
  return useProfileStore.getState().profile || null;
}

export function selectSavedProfile() {
  return useProfileStore.getState().profile?.profile || EMPTY_PROFILE;
}

export function selectProfileLoading() {
  return Boolean(useProfileStore.getState().profileLoading);
}

export function selectProfileSaving() {
  return Boolean(useProfileStore.getState().profileSaving);
}

export function selectProfileError() {
  return useProfileStore.getState().profileError || '';
}

export function selectProfileLoadStatus() {
  return useProfileStore.getState().profileLoadStatus || 'idle';
}

export function useProfileRecord() {
  return useProfileStore((state) => state.profile);
}

export function useIsOnboardingComplete() {
  return useSyncExternalStore(
    useProfileStore.subscribe,
    () => Boolean(useProfileStore.getState().profile?.onboardingCompleted),
    () => false
  );
}

export function useSavedProfile() {
  return useProfileStore((state) => state.profile?.profile || EMPTY_PROFILE);
}

export function useProfileLoading() {
  return useProfileStore((state) => Boolean(state.profileLoading));
}

export function useProfileSaving() {
  return useProfileStore((state) => Boolean(state.profileSaving));
}

export function useProfileError() {
  return useProfileStore((state) => state.profileError || '');
}

export function useProfileLoadStatus() {
  return useProfileStore((state) => state.profileLoadStatus || 'idle');
}

export function useLoadProfileAction() {
  return useProfileStore((state) => state.loadProfile);
}

export function useSaveProfileAction() {
  return useProfileStore((state) => state.saveProfile);
}

export function useCompleteOnboardingAction() {
  return useProfileStore((state) => state.completeOnboarding);
}

export function useClearProfileErrorAction() {
  return useProfileStore((state) => state.clearProfileError);
}

export function useSetProfileLocalAction() {
  return useProfileStore((state) => state.setProfileLocal);
}

export function useClearProfileAction() {
  return useProfileStore((state) => state.clearProfile);
}

export function useSaveProfilePhotoAction() {
  return useProfileStore((state) => state.saveProfilePhoto);
}
