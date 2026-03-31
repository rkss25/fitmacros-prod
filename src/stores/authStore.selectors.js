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

export function useInitAuthAction() {
  return useAuthStore((state) => state.initAuth);
}

export function useLoginWithGoogleAction() {
  return useAuthStore((state) => state.loginWithGoogle);
}

export function useLogoutAction() {
  return useAuthStore((state) => state.logout);
}

export function useClearAuthErrorAction() {
  return useAuthStore((state) => state.clearAuthError);
}