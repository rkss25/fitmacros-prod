import { describe, expect, it } from 'vitest';

import {
  getAuthenticatedMoreScreenForPath,
  isAuthenticatedMoreContextPath,
  resolveLegacyProtectedPath,
  resolveLegacyProtectedUiState,
} from './protectedRouteNavigation';

describe('Phase 1I protected route bridge', () => {
  it('hydrates canonical app tabs from Expo route paths', () => {
    expect(resolveLegacyProtectedUiState('/today')).toEqual({ tab: 'dashboard', moreScreen: null });
    expect(resolveLegacyProtectedUiState('/history')).toEqual({ tab: 'history', moreScreen: null });
    expect(resolveLegacyProtectedUiState('/meals')).toEqual({ tab: 'templates', moreScreen: null });
    expect(resolveLegacyProtectedUiState('/projection-simulator')).toEqual({ tab: 'projectionSimulator', moreScreen: null });
  });

  it('preserves authenticated More-context behavior on canonical public/utility paths', () => {
    expect(resolveLegacyProtectedUiState('/support')).toEqual({ tab: 'more', moreScreen: 'support' });
    expect(resolveLegacyProtectedUiState('/delete-account')).toEqual({ tab: 'more', moreScreen: 'delete-account' });
    expect(resolveLegacyProtectedUiState('/feedback')).toEqual({ tab: 'more', moreScreen: 'feedback' });
    expect(getAuthenticatedMoreScreenForPath('/install-app')).toBe('install-app');
    expect(isAuthenticatedMoreContextPath('/privacy')).toBe(true);
    expect(isAuthenticatedMoreContextPath('/about')).toBe(false);
  });

  it('maps legacy tab/context state back to canonical Expo paths without inventing /more', () => {
    expect(resolveLegacyProtectedPath({ activeTab: 'dashboard' })).toBe('/today');
    expect(resolveLegacyProtectedPath({ activeTab: 'templates' })).toBe('/meals');
    expect(resolveLegacyProtectedPath({ activeTab: 'more', moreContextScreen: 'feedback' })).toBe('/feedback');
    expect(resolveLegacyProtectedPath({ activeTab: 'more', moreContextScreen: null })).toBeNull();
  });
});
