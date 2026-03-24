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

    const updateViewportVariables = () => {
      const nextState = calculateMobileViewportState({
        innerHeight: window.innerHeight,
        viewportHeight: viewport?.height ?? window.innerHeight,
        viewportOffsetTop: viewport?.offsetTop ?? 0,
      });

      setRootViewportVariables(root, nextState);
      return nextState;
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

    const handleViewportChange = () => {
      updateViewportVariables();
    };

    const handleFocusIn = () => {
      recenterFocusedField();
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        updateViewportVariables();
      }, 60);
    };

    viewport?.addEventListener('resize', handleViewportChange);
    viewport?.addEventListener('scroll', handleViewportChange);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', handleViewportChange);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      window.clearTimeout(scrollTimeoutId);
      viewport?.removeEventListener('resize', handleViewportChange);
      viewport?.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('orientationchange', handleViewportChange);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      resetRootViewportVariables(root);
    };
  }, []);
}

// FILE: /src/lib/hooks/useMobileViewportHardening.js