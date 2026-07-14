import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';

const MOBILE_KEYBOARD_MIN_INSET_PX = 120;
const FOCUSABLE_FIELD_SELECTOR = [
  'input:not([type="button"]):not([type="checkbox"]):not([type="color"]):not([type="file"]):not([type="hidden"]):not([type="image"]):not([type="radio"]):not([type="range"]):not([type="reset"]):not([type="submit"])',
  'textarea',
  'select',
  '[contenteditable="true"]',
].join(', ');

function getWindow(environment = globalThis) {
  return environment?.window || null;
}

function getNavigator(environment = globalThis) {
  return environment?.navigator || null;
}

export function getFocusableFieldSelector() {
  return FOCUSABLE_FIELD_SELECTOR;
}

export function supportsVisualViewport(environment = globalThis) {
  return Boolean(getWindow(environment)?.visualViewport);
}

export function isLikelyTouchDevice(environment = globalThis) {
  const rootWindow = getWindow(environment);
  const navigatorObject = getNavigator(environment);

  if ((navigatorObject?.maxTouchPoints || 0) > 0) {
    return true;
  }

  if (typeof rootWindow?.matchMedia === 'function') {
    return rootWindow.matchMedia('(pointer: coarse)').matches;
  }

  return false;
}

export function shouldEnableMobileViewportHardening(environment = globalThis) {
  return Boolean(getWindow(environment)) && (
    getIsCapacitorNativeContext(environment) || isLikelyTouchDevice(environment)
  );
}

export function calculateMobileViewportState({
  innerHeight = 0,
  viewportHeight = 0,
  viewportOffsetTop = 0,
} = {}) {
  const normalizedInnerHeight = Math.max(0, Math.round(innerHeight || 0));
  const normalizedViewportHeight = Math.max(
    0,
    Math.round(viewportHeight || normalizedInnerHeight)
  );
  const normalizedViewportOffsetTop = Math.max(
    0,
    Math.round(viewportOffsetTop || 0)
  );
  const keyboardInsetHeight = Math.max(
    0,
    normalizedInnerHeight -
      (normalizedViewportHeight + normalizedViewportOffsetTop)
  );

  return {
    appHeight: normalizedInnerHeight || normalizedViewportHeight,
    viewportHeight: normalizedViewportHeight,
    viewportOffsetTop: normalizedViewportOffsetTop,
    keyboardInsetHeight,
    keyboardOpen: keyboardInsetHeight >= MOBILE_KEYBOARD_MIN_INSET_PX,
  };
}

export function isFocusableTextInput(element) {
  if (!element || typeof element?.matches !== 'function') {
    return false;
  }

  return element.matches(FOCUSABLE_FIELD_SELECTOR);
}

function isWithinBottomComposer(element) {
  return Boolean(element?.closest?.('[data-bottom-composer-root="true"]'));
}

export function shouldUseVisualViewportKeyboardState({
  keyboardOpen = false,
  activeElement,
} = {}) {
  return Boolean(keyboardOpen && isFocusableTextInput(activeElement));
}

export function shouldRecenterFocusedField({
  keyboardOpen = false,
  activeElement,
} = {}) {
  if (!keyboardOpen || !isFocusableTextInput(activeElement)) {
    return false;
  }

  if (isWithinBottomComposer(activeElement)) {
    return false;
  }

  return true;
}

// FILE: /src/lib/ui/mobileViewport.js