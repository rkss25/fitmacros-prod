import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../../app/routes.config', () => ({
  appRouteByTab: {
    dashboard: '/today',
    history: '/history',
    quickLog: '/quick-log',
    insights: '/insights',
    more: '/more',
    templates: '/templates',
    profile: '/profile',
    premium: '/premium',
    notifications: '/notifications',
    projectionSimulator: '/projection-simulator',
  },
  getAppTabForPath: (pathname) => {
    const map = {
      '/today': 'dashboard',
      '/history': 'history',
      '/quick-log': 'quickLog',
      '/insights': 'insights',
      '/more': 'more',
      '/templates': 'templates',
      '/profile': 'profile',
      '/premium': 'premium',
      '/notifications': 'notifications',
      '/projection-simulator': 'projectionSimulator',
    };
    return pathname === '/' ? 'dashboard' : map[pathname] || null;
  },
  publicRouteMap: {
    '/': null,
    '/login': 'login',
    '/features': 'features',
    '/pricing': 'pricing',
    '/terms': 'terms',
    '/privacy': 'privacy',
    '/about': 'about',
  },
}));

vi.mock('../../app/seo/routeManifest', () => ({
  getNormalizedPath: (p) => {
    if (!p || p === '/') return '/';
    return p.replace(/\/+$/, '') || '/';
  },
}));

import useRouteResolution from './useRouteResolution';

describe('useRouteResolution', () => {
  let setActiveTab;
  let openMoreContextScreen;
  let resetMoreContextScreen;
  let setPublicScreen;
  let resetPublicScreen;

  beforeEach(() => {
    setActiveTab = vi.fn();
    openMoreContextScreen = vi.fn();
    resetMoreContextScreen = vi.fn();
    setPublicScreen = vi.fn();
    resetPublicScreen = vi.fn();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
  });

  function renderRouteHook(overrides = {}) {
    return renderHook(() =>
      useRouteResolution({
        authReady: true,
        userId: '',
        activeTab: 'dashboard',
        moreContextScreen: null,
        setActiveTab,
        openMoreContextScreen,
        resetMoreContextScreen,
        setPublicScreen,
        resetPublicScreen,
        ...overrides,
      })
    );
  }

  it('returns "/" as pathname for unauthenticated users on root', () => {
    const { result } = renderRouteHook();
    expect(result.current.pathname).toBe('/');
  });

  it('returns the authenticated path based on activeTab', () => {
    const { result } = renderRouteHook({
      userId: 'user_123',
      activeTab: 'history',
    });
    expect(result.current.pathname).toBe('/history');
  });

  it('sets public screen for unauthenticated users on /login', () => {
    window.history.replaceState({}, '', '/login');

    renderRouteHook();

    expect(setPublicScreen).toHaveBeenCalledWith('login');
  });

  it('redirects unauthenticated users from protected routes to /', () => {
    window.history.replaceState({}, '', '/history');

    renderRouteHook();

    expect(window.location.pathname).toBe('/');
  });

  it('hydrates activeTab from URL on first authenticated render', async () => {
    window.history.replaceState({}, '', '/history');

    renderRouteHook({
      userId: 'user_123',
      activeTab: 'dashboard',
    });

    expect(setActiveTab).toHaveBeenCalledWith('history');
  });

  it('hydrates moreContextScreen from URL for more-context paths', async () => {
    window.history.replaceState({}, '', '/faq');

    renderRouteHook({
      userId: 'user_123',
      activeTab: 'dashboard',
    });

    expect(openMoreContextScreen).toHaveBeenCalledWith('faq');
  });

  it('provides navigatePublicScreen function', () => {
    const { result } = renderRouteHook();

    expect(typeof result.current.navigatePublicScreen).toBe('function');
  });

  it('provides syncBrowserLocation function', () => {
    const { result } = renderRouteHook();

    expect(typeof result.current.syncBrowserLocation).toBe('function');
  });

  it('navigatePublicScreen updates browser location', () => {
    const { result } = renderRouteHook();

    act(() => {
      result.current.navigatePublicScreen('/features');
    });

    expect(window.location.pathname).toBe('/features');
  });
});
