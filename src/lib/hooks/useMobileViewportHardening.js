import { useEffect } from 'react';
import {
  calculateMobileViewportState,
  shouldEnableMobileViewportHardening,
  shouldRecenterFocusedField,
  supportsVisualViewport,
} from '../ui/mobileViewport';

const ROOT_KEYBOARD_OPEN_ATTRIBUTE = 'data-virtual-keyboard-open';
const FALLBACK_APP_HEIGHT = '100dvh';

function setRootViewportVariables(root, state) {
  root.style.setProperty('--app-height', `${state.appHeight}px`);
  root.style.setProperty('--visual-viewport-height', `${state.viewportHeight}px`);
  root.style.setProperty(
    '--visual-viewport-offset-top',
    `${state.viewportOffsetTop}px`
  );
  root.style.setProperty(
    '--keyboard-inset-height',
    `${state.keyboardInsetHeight}px`
  );
  root.style.setProperty(
    '--header-effective-height',
    state.keyboardOpen ? '0px' : 'var(--header-offset-height)'
  );
  root.style.setProperty(
    '--bottom-nav-effective-height',
    state.keyboardOpen ? '0px' : 'var(--bottom-nav-total-height)'
  );
  root.style.setProperty(
    '--composer-rail-bottom-padding',
    state.keyboardOpen
      ? '4px'
      : 'calc(max(var(--safe-area-bottom), 6px) + var(--bottom-nav-total-height) + 6px)'
  );
  root.style.setProperty(
    '--composer-footer-bottom-padding',
    state.keyboardOpen ? '6px' : 'calc(max(var(--safe-area-bottom), 8px) + 6px)'
  );

  if (state.keyboardOpen) {
    root.setAttribute(ROOT_KEYBOARD_OPEN_ATTRIBUTE, 'true');
    return;
  }

  root.removeAttribute(ROOT_KEYBOARD_OPEN_ATTRIBUTE);
}

function resetRootViewportVariables(root) {
  root.style.setProperty('--app-height', FALLBACK_APP_HEIGHT);
  root.style.setProperty('--visual-viewport-height', FALLBACK_APP_HEIGHT);
  root.style.setProperty('--visual-viewport-offset-top', '0px');
  root.style.setProperty('--keyboard-inset-height', '0px');
  root.style.setProperty(
    '--header-effective-height',
    'var(--header-offset-height)'
  );
  root.style.setProperty(
    '--bottom-nav-effective-height',
    'var(--bottom-nav-total-height)'
  );
  root.style.setProperty(
    '--composer-rail-bottom-padding',
    'calc(max(var(--safe-area-bottom), 6px) + var(--bottom-nav-total-height) + 6px)'
  );
  root.style.setProperty(
    '--composer-footer-bottom-padding',
    'calc(max(var(--safe-area-bottom), 8px) + 6px)'
  );
  root.removeAttribute(ROOT_KEYBOARD_OPEN_ATTRIBUTE);
}

export default function useMobileViewportHardening() {
  useEffect(() => {
    if (
      typeof document === 'undefined' ||
      typeof window === 'undefined' ||
      !shouldEnableMobileViewportHardening()
    ) {
      return undefined;
    }

    const root = document.documentElement;
    const viewport = supportsVisualViewport() ? window.visualViewport : null;
    let scrollTimeoutId = 0;
    let frameId = 0;
    let lastKeyboardOpen = false;

    const updateViewportVariables = () => {
      const nextState = calculateMobileViewportState({
        innerHeight: window.innerHeight,
        viewportHeight: viewport?.height ?? window.innerHeight,
        viewportOffsetTop: viewport?.offsetTop ?? 0,
      });

      setRootViewportVariables(root, nextState);
      lastKeyboardOpen = nextState.keyboardOpen;
      return nextState;
    };

    const scheduleViewportUpdate = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        updateViewportVariables();
      });
    };

    const recenterFocusedField = () => {
      const nextState = updateViewportVariables();
      const activeElement = document.activeElement;

      if (
        !shouldRecenterFocusedField({
          keyboardOpen: nextState.keyboardOpen,
          activeElement,
        })
      ) {
        return;
      }

      window.clearTimeout(scrollTimeoutId);
      scrollTimeoutId = window.setTimeout(() => {
        activeElement?.scrollIntoView?.({
          block: 'center',
          inline: 'nearest',
          behavior: 'smooth',
        });
      }, 140);
    };

    updateViewportVariables();

    const handleViewportResize = () => {
      scheduleViewportUpdate();
    };

    const handleViewportScroll = () => {
      if (!lastKeyboardOpen) {
        return;
      }
      scheduleViewportUpdate();
    };

    const handleFocusIn = () => {
      recenterFocusedField();
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        updateViewportVariables();
      }, 60);
    };

    viewport?.addEventListener('resize', handleViewportResize);
    viewport?.addEventListener('scroll', handleViewportScroll);
    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('orientationchange', handleViewportResize);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      window.clearTimeout(scrollTimeoutId);
      window.cancelAnimationFrame(frameId);
      viewport?.removeEventListener('resize', handleViewportResize);
      viewport?.removeEventListener('scroll', handleViewportScroll);
      window.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('orientationchange', handleViewportResize);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      resetRootViewportVariables(root);
    };
  }, []);
}

// FILE: /src/lib/hooks/useMobileViewportHardening.js
