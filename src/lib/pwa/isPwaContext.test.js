import { afterEach, describe, expect, it, vi } from 'vitest';

import { getIsCapacitorNativeContext, getIsPwaContext } from './isPwaContext';

function setStandaloneDisplayMode(isStandalone = false) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query) => ({
      matches: query === '(display-mode: standalone)' ? isStandalone : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function setIosStandalone(isStandalone = false) {
  Object.defineProperty(window.navigator, 'standalone', {
    configurable: true,
    value: isStandalone,
  });
}

function setCapacitorNative(isNative = false) {
  Object.defineProperty(window, 'Capacitor', {
    configurable: true,
    value: {
      isNativePlatform: vi.fn(() => isNative),
    },
  });
}

describe('getIsPwaContext', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(window, 'Capacitor');
    setStandaloneDisplayMode(false);
    setIosStandalone(false);
  });

  it('returns false for regular browser sessions', () => {
    setStandaloneDisplayMode(false);
    setIosStandalone(false);

    expect(getIsPwaContext()).toBe(false);
  });

  it('returns true for standalone display mode sessions', () => {
    setStandaloneDisplayMode(true);
    setIosStandalone(false);

    expect(getIsPwaContext()).toBe(true);
  });

  it('returns true for iOS standalone sessions', () => {
    setStandaloneDisplayMode(false);
    setIosStandalone(true);

    expect(getIsPwaContext()).toBe(true);
  });

  it('returns true for Capacitor native sessions', () => {
    setStandaloneDisplayMode(false);
    setIosStandalone(false);
    setCapacitorNative(true);

    expect(getIsPwaContext()).toBe(true);
    expect(getIsCapacitorNativeContext()).toBe(true);
  });

  it('returns false for explicit non-native Capacitor sessions', () => {
    setCapacitorNative(false);

    expect(getIsCapacitorNativeContext()).toBe(false);
  });
});
