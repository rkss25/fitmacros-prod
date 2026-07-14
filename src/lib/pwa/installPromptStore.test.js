import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

  Object.defineProperty(navigator, 'standalone', {
    configurable: true,
    value: false,
  });
}

describe('installPromptStore', () => {
  beforeEach(() => {
    vi.resetModules();
    window.localStorage.clear();
    setStandaloneDisplayMode(false);
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('does not treat prior accepted install measurement as currently installed after uninstall', async () => {
    const { markPwaInstallAccepted } = await import('./pwaRuntime');
    const { readPwaInstallPromptState } = await import('./installPromptStore');

    markPwaInstallAccepted();

    expect(readPwaInstallPromptState()).toEqual(expect.objectContaining({
      installed: false,
      available: false,
    }));
  });

  it('treats standalone display mode as the current installed state', async () => {
    setStandaloneDisplayMode(true);
    const { readPwaInstallPromptState } = await import('./installPromptStore');

    expect(readPwaInstallPromptState()).toEqual(expect.objectContaining({
      installed: true,
      available: false,
    }));
  });
});
