import { DEFAULT_ADMIN_CLAIMS } from '../lib/firebase/adminClaims';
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

export function selectEmailLinkStatus() {
  return useAuthStore.getState().emailLinkStatus || 'idle';
}

export function selectEmailLinkEmail() {
  return useAuthStore.getState().emailLinkEmail || '';
}

export function selectEmailLinkRetryAfterSeconds() {
  return Math.max(0, Number(useAuthStore.getState().emailLinkRetryAfterSeconds || 0));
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

export function selectAdminClaims() {
  return useAuthStore.getState().adminClaims || { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} };
}

export function selectIsAdmin() {
  return Boolean(selectAdminClaims().admin);
}

export function selectAdminRole() {
  return selectAdminClaims().adminRole || '';
}

export function selectAdminClaimsStatus() {
  return useAuthStore.getState().adminClaimsStatus || 'idle';
}

export function selectAdminPlanSimulationMode() {
  return useAuthStore.getState().adminPlanSimulationMode || 'actual';
}

export function selectAdminPremiumOverrideEnabled() {
  return Boolean(useAuthStore.getState().adminPremiumOverrideEnabled);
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

export function useEmailLinkStatus() {
  return useAuthStore((state) => state.emailLinkStatus || 'idle');
}

export function useEmailLinkEmail() {
  return useAuthStore((state) => state.emailLinkEmail || '');
}

export function useEmailLinkRetryAfterSeconds() {
  return useAuthStore((state) => Math.max(0, Number(state.emailLinkRetryAfterSeconds || 0)));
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

export function useAdminClaims() {
  return useAuthStore((state) => state.adminClaims || { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} });
}

export function useIsAdmin() {
  return useAuthStore((state) => Boolean(state.adminClaims?.admin));
}

export function useAdminRole() {
  return useAuthStore((state) => state.adminClaims?.adminRole || '');
}

export function useAdminClaimsStatus() {
  return useAuthStore((state) => state.adminClaimsStatus || 'idle');
}

export function useAdminPlanSimulationMode() {
  return useAuthStore((state) => state.adminPlanSimulationMode || 'actual');
}

export function useAdminPremiumOverrideEnabled() {
  return useAuthStore((state) => Boolean(state.adminPremiumOverrideEnabled));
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

export function useLoginWithEmailLinkAction() {
  return useAuthStore((state) => state.loginWithEmailLink);
}

export function useCompleteEmailLinkFromUrlAction() {
  return useAuthStore((state) => state.completeEmailLinkFromUrl);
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


export function useRefreshAdminClaimsAction() {
  return useAuthStore((state) => state.refreshAdminClaims);
}

export function useSetAdminPlanSimulationModeAction() {
  return useAuthStore((state) => state.setAdminPlanSimulationMode);
}

export function useSetAdminPremiumOverrideEnabledAction() {
  return useAuthStore((state) => state.setAdminPremiumOverrideEnabled);
}

export function useToggleAdminPremiumOverrideAction() {
  return useAuthStore((state) => state.toggleAdminPremiumOverride);
}
