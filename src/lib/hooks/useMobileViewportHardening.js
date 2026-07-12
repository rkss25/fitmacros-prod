import { useEffect } from 'react';
import {
  addNativeKeyboardListeners,
  configureNativeKeyboard,
  removeNativeKeyboardListeners,
  requestNativeKeyboardForFocusedInput,
} from '../native/capacitorKeyboardBridge';
import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
import {
  calculateMobileViewportState,
  shouldEnableMobileViewportHardening,
  isFocusableTextInput,
  shouldRecenterFocusedField,
  shouldUseVisualViewportKeyboardState,
  supportsVisualViewport,
} from '../ui/mobileViewport';

const ROOT_KEYBOARD_OPEN_ATTRIBUTE = 'data-virtual-keyboard-open';
const ROOT_CAPACITOR_NATIVE_ATTRIBUTE = 'data-capacitor-native';
const ROOT_NATIVE_PLATFORM_ATTRIBUTE = 'data-native-platform';
const ROOT_NATIVE_INPUT_FOCUSED_ATTRIBUTE = 'data-native-input-focused';
const ROOT_NATIVE_KEYBOARD_OPEN_ATTRIBUTE = 'data-native-keyboard-open';
const ROOT_STANDALONE_PWA_ATTRIBUTE = 'data-standalone-pwa';
const ROOT_IOS_STANDALONE_PWA_ATTRIBUTE = 'data-ios-standalone-pwa';
const FALLBACK_APP_HEIGHT = '100dvh';
const IOS_STANDALONE_VIEWPORT_SETTLE_DELAYS_MS = [60, 180, 420];

function readUserAgent() {
  return String(window.navigator?.userAgent || '').toLowerCase();
}

function isIosDevice() {
  return /iphone|ipad|ipod/.test(readUserAgent());
}

function isStandaloneDisplayMode() {
  if (window.navigator?.standalone === true) {
    return true;
  }

  if (typeof window.matchMedia === 'function') {
    return Boolean(window.matchMedia('(display-mode: standalone)').matches);
  }

  return false;
}

function readCapacitorNativePlatform() {
  if (!getIsCapacitorNativeContext()) {
    return '';
  }

  const capacitor = window.Capacitor || null;

  try {
    const platform = String(capacitor?.getPlatform?.() || '').trim().toLowerCase();
    return platform || 'native';
  } catch {
    return 'native';
  }
}

function setRootNativeViewportAttributes(root) {
  const platform = readCapacitorNativePlatform();

  if (!platform) {
    root.removeAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE);
    root.removeAttribute(ROOT_NATIVE_PLATFORM_ATTRIBUTE);
    return;
  }

  root.setAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE, 'true');
  root.setAttribute(ROOT_NATIVE_PLATFORM_ATTRIBUTE, platform);
}

function resetRootNativeViewportAttributes(root) {
  root.removeAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE);
  root.removeAttribute(ROOT_NATIVE_PLATFORM_ATTRIBUTE);
}

function setRootNativeInputFocusedAttribute(root, focused) {
  if (focused && root.getAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE) === 'true') {
    root.setAttribute(ROOT_NATIVE_INPUT_FOCUSED_ATTRIBUTE, 'true');
    return;
  }

  root.removeAttribute(ROOT_NATIVE_INPUT_FOCUSED_ATTRIBUTE);
}

function resetRootNativeInputFocusedAttribute(root) {
  root.removeAttribute(ROOT_NATIVE_INPUT_FOCUSED_ATTRIBUTE);
}

function setRootNativeKeyboardOpenAttribute(root, open) {
  if (open && root.getAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE) === 'true') {
    root.setAttribute(ROOT_NATIVE_KEYBOARD_OPEN_ATTRIBUTE, 'true');
    return;
  }

  root.removeAttribute(ROOT_NATIVE_KEYBOARD_OPEN_ATTRIBUTE);
}

function resetRootNativeKeyboardOpenAttribute(root) {
  root.removeAttribute(ROOT_NATIVE_KEYBOARD_OPEN_ATTRIBUTE);
}

function setRootPwaViewportAttributes(root) {
  const standalone = isStandaloneDisplayMode();
  const iosStandalone = standalone && isIosDevice();

  if (standalone) {
    root.setAttribute(ROOT_STANDALONE_PWA_ATTRIBUTE, 'true');
  } else {
    root.removeAttribute(ROOT_STANDALONE_PWA_ATTRIBUTE);
  }

  if (iosStandalone) {
    root.setAttribute(ROOT_IOS_STANDALONE_PWA_ATTRIBUTE, 'true');
  } else {
    root.removeAttribute(ROOT_IOS_STANDALONE_PWA_ATTRIBUTE);
  }
}

function resetRootPwaViewportAttributes(root) {
  root.removeAttribute(ROOT_STANDALONE_PWA_ATTRIBUTE);
  root.removeAttribute(ROOT_IOS_STANDALONE_PWA_ATTRIBUTE);
}

function isIosStandalonePwaRoot(root) {
  return root.getAttribute(ROOT_IOS_STANDALONE_PWA_ATTRIBUTE) === 'true';
}

function readViewportHeightBasis(root, viewport) {
  const innerHeight = window.innerHeight || 0;

  if (!isIosStandalonePwaRoot(root)) {
    return innerHeight;
  }

  return Math.max(
    innerHeight,
    viewport?.height || 0,
    document.documentElement?.clientHeight || 0,
    window.screen?.height || 0
  );
}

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
      : 'calc(max(var(--app-safe-area-bottom), 6px) + var(--bottom-nav-total-height) + 6px)'
  );
  root.style.setProperty(
    '--composer-footer-bottom-padding',
    state.keyboardOpen ? '6px' : 'calc(max(var(--app-safe-area-bottom), 8px) + 6px)'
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
    'calc(max(var(--app-safe-area-bottom), 6px) + var(--bottom-nav-total-height) + 6px)'
  );
  root.style.setProperty(
    '--composer-footer-bottom-padding',
    'calc(max(var(--app-safe-area-bottom), 8px) + 6px)'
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
    setRootPwaViewportAttributes(root);
    setRootNativeViewportAttributes(root);
    let scrollTimeoutId = 0;
    let frameId = 0;
    const viewportSettleTimeoutIds = [];
    let lastKeyboardOpen = false;
    let nativeKeyboardOpen = false;
    let nativeKeyboardInsetHeight = 0;
    let nativeKeyboardListenerHandles = [];
    let isMounted = true;

    configureNativeKeyboard();

    const updateViewportVariables = () => {
      const viewportState = calculateMobileViewportState({
        innerHeight: readViewportHeightBasis(root, viewport),
        viewportHeight: viewport?.height ?? window.innerHeight,
        viewportOffsetTop: viewport?.offsetTop ?? 0,
      });
      const activeElement = document.activeElement;
      const isNativeShell = root.getAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE) === 'true';
      const useVisualViewportKeyboardState =
        !isNativeShell &&
        shouldUseVisualViewportKeyboardState({
          keyboardOpen: viewportState.keyboardOpen,
          activeElement,
        });
      const nextState = nativeKeyboardOpen
        ? {
            ...viewportState,
            keyboardInsetHeight: Math.max(
              viewportState.keyboardInsetHeight,
              nativeKeyboardInsetHeight
            ),
            keyboardOpen: true,
          }
        : {
            ...viewportState,
            keyboardInsetHeight: useVisualViewportKeyboardState
              ? viewportState.keyboardInsetHeight
              : 0,
            keyboardOpen: useVisualViewportKeyboardState,
          };

      setRootNativeKeyboardOpenAttribute(root, nativeKeyboardOpen);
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

    addNativeKeyboardListeners({
      onShow: (info) => {
        nativeKeyboardOpen = true;
        nativeKeyboardInsetHeight = Math.max(0, Math.round(info?.keyboardHeight || 0));
        scheduleViewportUpdate();
      },
      onHide: () => {
        nativeKeyboardOpen = false;
        nativeKeyboardInsetHeight = 0;
        scheduleViewportUpdate();
      },
    })
      .then((handles) => {
        if (!isMounted) {
          removeNativeKeyboardListeners(handles);
          return;
        }

        nativeKeyboardListenerHandles = handles;
      })
      .catch(() => {});

    if (isIosStandalonePwaRoot(root)) {
      IOS_STANDALONE_VIEWPORT_SETTLE_DELAYS_MS.forEach((delay) => {
        viewportSettleTimeoutIds.push(
          window.setTimeout(() => {
            setRootPwaViewportAttributes(root);
            setRootNativeViewportAttributes(root);
            updateViewportVariables();
          }, delay)
        );
      });
    }

    const handleViewportResize = () => {
      setRootPwaViewportAttributes(root);
      setRootNativeViewportAttributes(root);
      scheduleViewportUpdate();
    };

    const handleViewportScroll = () => {
      if (!lastKeyboardOpen && !isIosStandalonePwaRoot(root)) {
        return;
      }
      scheduleViewportUpdate();
    };

    const syncNativeInputFocusState = () => {
      setRootNativeInputFocusedAttribute(
        root,
        isFocusableTextInput(document.activeElement)
      );
    };

    const handleFocusIn = () => {
      syncNativeInputFocusState();
      requestNativeKeyboardForFocusedInput();
      recenterFocusedField();
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        updateViewportVariables();
        syncNativeInputFocusState();
      }, 60);
    };

    viewport?.addEventListener('resize', handleViewportResize);
    viewport?.addEventListener('scroll', handleViewportScroll);
    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('orientationchange', handleViewportResize);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      isMounted = false;
      window.clearTimeout(scrollTimeoutId);
      viewportSettleTimeoutIds.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });
      removeNativeKeyboardListeners(nativeKeyboardListenerHandles);
      window.cancelAnimationFrame(frameId);
      viewport?.removeEventListener('resize', handleViewportResize);
      viewport?.removeEventListener('scroll', handleViewportScroll);
      window.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('orientationchange', handleViewportResize);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      resetRootPwaViewportAttributes(root);
      resetRootNativeInputFocusedAttribute(root);
      resetRootNativeKeyboardOpenAttribute(root);
      resetRootNativeViewportAttributes(root);
      resetRootViewportVariables(root);
    };
  }, []);
}

// FILE: /src/lib/hooks/useMobileViewportHardening.js
