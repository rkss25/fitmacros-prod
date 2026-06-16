import { useAuthStore } from './authStore';

export function selectAuthUser() {
  return useAuthStore.getState().user || null;
}

export function selectAuthLoading() {
  return Boolean(useAuthStore.getState().authLoading);
}

export function selectAuthReady() {
  return Boolean(useAuthStore.getState().authReady);
}

export function selectAuthError() {
  return useAuthStore.getState().authError || '';
}

export function selectAuthLoginHandoffActive() {
  return Boolean(useAuthStore.getState().authLoginHandoffActive);
}

export function selectFacebookLoginInProgress() {
  return Boolean(useAuthStore.getState().facebookLoginInProgress);
}

export function selectAuthProviderInProgress() {
  return useAuthStore.getState().authProviderInProgress || '';
}

export function selectAuthLastProvider() {
  return useAuthStore.getState().authLastProvider || '';
}

export function selectAuthBootstrapProfile() {
  return useAuthStore.getState().authBootstrapProfile || null;
}

export function selectAuthBootstrapWasCreated() {
  return Boolean(useAuthStore.getState().authBootstrapWasCreated);
}

export function selectAuthBootstrapStatus() {
  return useAuthStore.getState().authBootstrapStatus || 'idle';
}

export function useAuthUser() {
  return useAuthStore((state) => state.user || null);
}

export function useAuthLoading() {
  return useAuthStore((state) => Boolean(state.authLoading));
}

export function useAuthReady() {
  return useAuthStore((state) => Boolean(state.authReady));
}

export function useAuthError() {
  return useAuthStore((state) => state.authError || '');
}

export function useAuthLoginHandoffActive() {
  return useAuthStore((state) => Boolean(state.authLoginHandoffActive));
}

export function useFacebookLoginInProgress() {
  return useAuthStore((state) => Boolean(state.facebookLoginInProgress));
}

export function useAuthProviderInProgress() {
  return useAuthStore((state) => state.authProviderInProgress || '');
}

export function useAuthLastProvider() {
  return useAuthStore((state) => state.authLastProvider || '');
}

export function useAuthBootstrapProfile() {
  return useAuthStore((state) => state.authBootstrapProfile || null);
}

export function useAuthBootstrapWasCreated() {
  return useAuthStore((state) => Boolean(state.authBootstrapWasCreated));
}

export function useAuthBootstrapStatus() {
  return useAuthStore((state) => state.authBootstrapStatus || 'idle');
}

export function useInitAuthAction() {
  return useAuthStore((state) => state.initAuth);
}

export function useLoginWithGoogleAction() {
  return useAuthStore((state) => state.loginWithGoogle);
}

export function useLoginWithFacebookAction() {
  return useAuthStore((state) => state.loginWithFacebook);
}

export function useLogoutAction() {
  return useAuthStore((state) => state.logout);
}

export function useClearAuthErrorAction() {
  return useAuthStore((state) => state.clearAuthError);
}

export function useClearAuthLoginHandoffAction() {
  return useAuthStore((state) => state.clearAuthLoginHandoff);
}
