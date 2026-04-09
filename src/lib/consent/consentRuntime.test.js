import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

const originalWindow = globalThis.window;

beforeEach(() => {
  vi.resetModules();

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      localStorage: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
    },
  });
});

afterAll(() => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: originalWindow,
  });
});

describe('consentRuntime', () => {
  it('defaults to strict consent-off state until a user makes a choice', async () => {
    const consentRuntime = await import('./consentRuntime');

    expect(consentRuntime.getConsentState()).toEqual({
      version: 1,
      necessary: true,
      analytics: false,
      marketing: false,
      hasInteracted: false,
      updatedAt: null,
    });
    expect(consentRuntime.canTrackAnalytics()).toBe(false);
    expect(consentRuntime.hasUserMadeConsentDecision()).toBe(false);
  });

  it('accepts all non-essential categories explicitly', async () => {
    const consentRuntime = await import('./consentRuntime');

    const result = consentRuntime.acceptAllConsent();

    expect(result.analytics).toBe(true);
    expect(result.marketing).toBe(true);
    expect(result.hasInteracted).toBe(true);
    expect(typeof result.updatedAt).toBe('number');
    expect(consentRuntime.canTrackAnalytics()).toBe(true);
  });

  it('normalizes partial stored consent payloads safely', async () => {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      writable: true,
      value: {
        localStorage: {
          getItem: vi.fn(() => '{"version":"broken","analytics":"yes"}'),
          setItem: vi.fn(),
          removeItem: vi.fn(),
        },
      },
    });

    const consentRuntime = await import('./consentRuntime');

    expect(consentRuntime.getConsentState()).toEqual({
      version: 1,
      necessary: true,
      analytics: true,
      marketing: false,
      hasInteracted: false,
      updatedAt: null,
    });
  });

  it('hydrates an explicit persisted consent state when provided by the user profile', async () => {
    const consentRuntime = await import('./consentRuntime');

    const result = consentRuntime.restoreConsentState({
      analytics: true,
      marketing: false,
      hasInteracted: true,
      updatedAt: 456,
    });

    expect(result).toEqual({
      version: 1,
      necessary: true,
      analytics: true,
      marketing: false,
      hasInteracted: true,
      updatedAt: 456,
    });
    expect(consentRuntime.hasUserMadeConsentDecision()).toBe(true);
    expect(consentRuntime.canTrackAnalytics()).toBe(true);
  });
});
