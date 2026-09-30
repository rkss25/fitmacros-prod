import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import BottomNav from './BottomNav';
import ContentFrame from './ContentFrame';
import TopNav from './TopNav';
import GlobalFeedbackLayer from '../ui/GlobalFeedbackLayer';
import { resetUiStoreToSafeState, useUiStore } from '../../stores/uiStore';
import { ProtectedNavigationProvider } from '../../navigation/protected/ProtectedNavigationContext';
import { getProtectedTabForPath, primaryProtectedTabs } from '../../navigation/protected/protectedNavigationConfig';

const MOBILE_BROWSER_SMOKE_VIEWPORTS = Object.freeze([
  { label: '390x844', width: 390, height: 844, route: '/today' },
  { label: '430x932', width: 430, height: 932, route: '/quick-log' },
  { label: '768x1024', width: 768, height: 1024, route: '/meals' },
  { label: '1024x768', width: 1024, height: 768, route: '/history' },
]);

const MOBILE_BROWSER_SMOKE_ROUTES = Object.freeze([
  '/today',
  '/quick-log',
  '/meals',
  '/history',
  '/insights',
  '/more',
]);

function installViewport({ width, height, coarsePointer = true, saveData = false } = {}) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: height });
  Object.defineProperty(window.navigator, 'maxTouchPoints', { configurable: true, value: coarsePointer ? 5 : 0 });
  Object.defineProperty(window.navigator, 'connection', {
    configurable: true,
    value: {
      saveData,
      effectiveType: saveData ? '2g' : '4g',
    },
  });

  window.matchMedia = vi.fn((query) => ({
    matches: query === '(pointer: coarse)' ? coarsePointer : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  window.visualViewport = {
    width,
    height,
    offsetTop: 0,
    offsetLeft: 0,
    pageTop: 0,
    pageLeft: 0,
    scale: 1,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

function renderMobileShell(route = '/today', navigationOverrides = {}) {
  const navigation = {
    activeTab: getProtectedTabForPath(route) || 'dashboard',
    navigateToTab: vi.fn(),
    navigateToMoreScreen: vi.fn(),
    ...navigationOverrides,
  };

  return {
    navigation,
    ...render(
      <ProtectedNavigationProvider value={navigation}>
        <>
          <a href="#main-content" className="fitmacros-skip-nav">
            Skip to main content
          </a>
          <ContentFrame routeKey={route}>
            <TopNav />
            <section aria-label={`Smoke route ${route}`}>
              <h1>Mobile browser smoke</h1>
              <p>{MOBILE_BROWSER_SMOKE_ROUTES.join(' ')}</p>
              <button type="button">Focusable action</button>
              <div data-testid="scroll-spacer" aria-hidden="true" />
            </section>
          </ContentFrame>
          <GlobalFeedbackLayer />
          <BottomNav />
        </>
      </ProtectedNavigationProvider>
    ),
  };
}

describe('mobile/browser shell smoke automation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetUiStoreToSafeState();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it.each(MOBILE_BROWSER_SMOKE_VIEWPORTS)('keeps shared app chrome available at $label for $route', (viewport) => {
    installViewport(viewport);
    renderMobileShell(viewport.route);

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
    expect(main).toHaveClass('fitmacros-content-frame');
    expect(screen.getByRole('banner', { name: /app header/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toHaveClass('fitmacros-bottom-nav');
    expect(screen.getByRole('tablist', { name: /app sections/i })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(5);
    const activeTabKey = getProtectedTabForPath(viewport.route) || 'dashboard';
    const activeTab = primaryProtectedTabs.find((tab) => tab.key === activeTabKey);
    expect(activeTab).toBeTruthy();
    expect(screen.getByRole('tab', { name: activeTab.label })).toHaveAttribute('aria-selected', 'true');
  });

  it('uses shared top nav peek behavior from ContentFrame scroll intent', () => {
    installViewport({ width: 390, height: 844 });
    renderMobileShell('/today');

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('data-top-nav-visible', 'true');
    expect(main).toHaveAttribute('data-top-nav-mode', 'visible');

    Object.defineProperty(main, 'scrollTop', { configurable: true, writable: true, value: 120 });
    act(() => {
      fireEvent.scroll(main);
    });

    expect(main).toHaveAttribute('data-top-nav-visible', 'false');
    expect(main).toHaveAttribute('data-top-nav-mode', 'hidden');

    main.scrollTop = 82;
    act(() => {
      fireEvent.scroll(main);
    });

    expect(main).toHaveAttribute('data-top-nav-visible', 'false');
    expect(main).toHaveAttribute('data-top-nav-mode', 'hidden');

    main.scrollTop = 38;
    act(() => {
      fireEvent.scroll(main);
    });

    expect(main).toHaveAttribute('data-top-nav-visible', 'true');
    expect(main).toHaveAttribute('data-top-nav-mode', 'peek');

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(main).toHaveAttribute('data-top-nav-visible', 'false');
    expect(main).toHaveAttribute('data-top-nav-mode', 'hidden');
  });


  it('commits bottom-nav tab changes through the Expo navigation boundary on touch pointerdown', () => {
    installViewport({ width: 390, height: 844 });
    const { navigation } = renderMobileShell('/today');

    fireEvent.pointerDown(screen.getByRole('tab', { name: /insights/i }), {
      pointerType: 'touch',
    });

    expect(navigation.navigateToTab).toHaveBeenCalledWith('insights');
    expect(useUiStore.getState().activeTab).toBe('dashboard');
  });

  it('renders shared toast notices above authenticated chrome only from the global feedback layer', () => {
    installViewport({ width: 390, height: 844 });
    renderMobileShell('/quick-log');

    act(() => {
      useUiStore.getState().showFeedbackToast({
        variant: 'warning',
        message: 'A newer version is available.',
        persistent: true,
        dismissible: true,
        actionLabel: 'Reload',
        onAction: vi.fn(),
      });
    });

    expect(screen.getByText('A newer version is available.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload/i })).toBeInTheDocument();
  });
});
