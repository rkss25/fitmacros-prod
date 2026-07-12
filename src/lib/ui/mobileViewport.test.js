import {
  calculateMobileViewportState,
  isFocusableTextInput,
  shouldEnableMobileViewportHardening,
  shouldRecenterFocusedField,
  shouldUseVisualViewportKeyboardState,
  supportsVisualViewport,
} from './mobileViewport';

describe('mobileViewport', () => {
  function createEnvironment({
    maxTouchPoints = 0,
    coarsePointer = false,
    withVisualViewport = false,
    capacitorNative = false,
  } = {}) {
    return {
      navigator: {
        maxTouchPoints,
      },
      window: {
        matchMedia: (query) => ({
          matches: query === '(pointer: coarse)' ? coarsePointer : false,
        }),
        ...(capacitorNative
          ? {
              Capacitor: {
                isNativePlatform: () => true,
                getPlatform: () => 'ios',
              },
            }
          : null),
        ...(withVisualViewport
          ? {
              visualViewport: {
                height: 640,
                offsetTop: 0,
              },
            }
          : null),
      },
    };
  }

  it('detects touch-device viewport hardening eligibility', () => {
    expect(
      shouldEnableMobileViewportHardening(
        createEnvironment({ maxTouchPoints: 5 })
      )
    ).toBe(true);

    expect(
      shouldEnableMobileViewportHardening(
        createEnvironment({ coarsePointer: true })
      )
    ).toBe(true);

    expect(shouldEnableMobileViewportHardening(createEnvironment())).toBe(false);

    expect(
      shouldEnableMobileViewportHardening(
        createEnvironment({ capacitorNative: true })
      )
    ).toBe(true);
  });

  it('detects visual viewport support', () => {
    expect(supportsVisualViewport(createEnvironment())).toBe(false);
    expect(
      supportsVisualViewport(createEnvironment({ withVisualViewport: true }))
    ).toBe(true);
  });

  it('calculates keyboard inset from visual viewport measurements', () => {
    expect(
      calculateMobileViewportState({
        innerHeight: 844,
        viewportHeight: 524,
        viewportOffsetTop: 0,
      })
    ).toEqual({
      appHeight: 844,
      viewportHeight: 524,
      viewportOffsetTop: 0,
      keyboardInsetHeight: 320,
      keyboardOpen: true,
    });
  });

  it('keeps keyboard closed for minor viewport deltas', () => {
    expect(
      calculateMobileViewportState({
        innerHeight: 844,
        viewportHeight: 760,
        viewportOffsetTop: 0,
      }).keyboardOpen
    ).toBe(false);
  });


  it('keeps visual viewport keyboard state tied to focused text input', () => {
    const inputElement = {
      matches: (selector) => selector.includes('input:not'),
    };
    const buttonElement = {
      matches: () => false,
    };

    expect(
      shouldUseVisualViewportKeyboardState({
        keyboardOpen: true,
        activeElement: inputElement,
      })
    ).toBe(true);

    expect(
      shouldUseVisualViewportKeyboardState({
        keyboardOpen: true,
        activeElement: buttonElement,
      })
    ).toBe(false);

    expect(
      shouldUseVisualViewportKeyboardState({
        keyboardOpen: false,
        activeElement: inputElement,
      })
    ).toBe(false);
  });

  it('treats keyboard-open layouts as zero bottom-nav offset', () => {
    const keyboardOpenState = calculateMobileViewportState({
      innerHeight: 844,
      viewportHeight: 524,
      viewportOffsetTop: 0,
    });

    const keyboardClosedState = calculateMobileViewportState({
      innerHeight: 844,
      viewportHeight: 844,
      viewportOffsetTop: 0,
    });

    expect(keyboardOpenState.keyboardOpen).toBe(true);
    expect(keyboardClosedState.keyboardOpen).toBe(false);
  });

  it('recognizes focusable text inputs for recentering', () => {
    const inputElement = {
      matches: (selector) => selector.includes('input:not'),
    };

    const buttonElement = {
      matches: () => false,
    };

    expect(isFocusableTextInput(inputElement)).toBe(true);
    expect(isFocusableTextInput(buttonElement)).toBe(false);

    expect(
      shouldRecenterFocusedField({
        keyboardOpen: true,
        activeElement: inputElement,
      })
    ).toBe(true);

    expect(
      shouldRecenterFocusedField({
        keyboardOpen: false,
        activeElement: inputElement,
      })
    ).toBe(false);
  });
});

// FILE: /src/lib/ui/mobileViewport.test.js