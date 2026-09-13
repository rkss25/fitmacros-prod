import { describe, expect, it } from 'vitest';

import {
  getProtectedPathForTab,
  getProtectedTabForPath,
  primaryProtectedTabs,
  protectedNativeStackScreens,
} from './protectedNavigationConfig';
import {
  AUTHENTICATED_MORE_PATH_BY_SCREEN,
  isBlockedAuthenticatedMoreScreen,
} from './authenticatedMoreRoutes';

describe('Expo protected navigation contract', () => {
  it('maps primary tabs directly to canonical Expo Router paths and native route names', () => {
    expect(primaryProtectedTabs.map((tab) => tab.path)).toEqual([
      '/today',
      '/history',
      '/quick-log',
      '/insights',
      '/meals',
    ]);
    expect(primaryProtectedTabs.map((tab) => tab.routeName)).toEqual([
      'today',
      'history',
      'quick-log',
      'insights',
      'meals',
    ]);
    expect(getProtectedPathForTab('dashboard')).toBe('/today');
    expect(getProtectedPathForTab('templates')).toBe('/meals');
    expect(getProtectedTabForPath('/history')).toBe('history');
    expect(getProtectedTabForPath('/quick-log')).toBe('quickLog');
  });

  it('keeps secondary native destinations in the protected stack rather than the primary tab bar', () => {
    expect(protectedNativeStackScreens.map((screen) => screen.path)).toEqual([
      '/profile',
      '/premium',
      '/notifications',
      '/projection-simulator',
      '/feedback',
      '/install-app',
      '/admin',
      '/wiki',
    ]);
    expect(protectedNativeStackScreens.some((screen) => screen.path === '/today')).toBe(false);
  });

  it('keeps authenticated More destinations on canonical URLs without inventing /more', () => {
    expect(AUTHENTICATED_MORE_PATH_BY_SCREEN.support).toBe('/support');
    expect(AUTHENTICATED_MORE_PATH_BY_SCREEN.feedback).toBe('/feedback');
    expect(AUTHENTICATED_MORE_PATH_BY_SCREEN['delete-account']).toBe('/delete-account');
    expect(Object.values(AUTHENTICATED_MORE_PATH_BY_SCREEN)).not.toContain('/more');
  });

  it('blocks marketing destinations from becoming authenticated More context', () => {
    expect(isBlockedAuthenticatedMoreScreen('about')).toBe(true);
    expect(isBlockedAuthenticatedMoreScreen('article:protein')).toBe(true);
    expect(isBlockedAuthenticatedMoreScreen('support')).toBe(false);
  });
});
