import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

const originalWindow = globalThis.window;
const originalNavigator = globalThis.navigator;
const originalFetch = globalThis.fetch;
const originalDocument = globalThis.document;

beforeEach(() => {
  vi.resetModules();

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      location: {
        hostname: 'localhost',
        search: '',
        pathname: '/',
      },
      localStorage: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      gtag: vi.fn(),
    },
  });

  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    writable: true,
    value: {
      head: {
        appendChild: vi.fn(),
      },
      getElementById: vi.fn(() => null),
      createElement: vi.fn(() => ({
        set id(value) {
          this._id = value;
        },
        get id() {
          return this._id;
        },
      })),
    },
  });

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    writable: true,
    value: {
      sendBeacon: vi.fn(() => true),
    },
  });

  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    writable: true,
    value: vi.fn(() => Promise.resolve({ ok: true })),
  });
});

afterAll(() => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: originalWindow,
  });

  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    writable: true,
    value: originalDocument,
  });

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    writable: true,
    value: originalNavigator,
  });

  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    writable: true,
    value: originalFetch,
  });
});

function getGtagEventCalls() {
  return globalThis.window.gtag.mock.calls.filter(([command]) => command === 'event');
}

describe('analytics tracking', () => {
  it('initializes the GA runtime only through consent state and reacts to later consent changes', async () => {
    const consentRuntime = await import('../consent/consentRuntime');
    const analytics = await import('./analytics');

    expect(analytics.initAnalyticsRuntime()).toBe(true);
    expect(globalThis.window['ga-disable-G-54LSJNHQSG']).toBe(true);
    expect(globalThis.document.head.appendChild).not.toHaveBeenCalled();

    consentRuntime.acceptAllConsent();

    expect(globalThis.window['ga-disable-G-54LSJNHQSG']).toBe(false);
    expect(globalThis.document.head.appendChild).toHaveBeenCalledTimes(1);
    expect(globalThis.window.gtag).toHaveBeenCalledWith(
      'config',
      'G-54LSJNHQSG',
      expect.objectContaining({ send_page_view: false, debug_mode: true })
    );

    analytics.resetAnalyticsRuntimeForTests();
  });

  it('blocks analytics events until consent is granted', async () => {
    const analytics = await import('./analytics');

    const result = analytics.trackEvent('landing_view', {
      pathname: '/',
    });

    expect(result).toBeNull();
    expect(globalThis.window.gtag).not.toHaveBeenCalled();
    expect(analytics.getTrackedEvents()).toHaveLength(0);
  });

  it('allows analytics events after consent is granted', async () => {
    const consentRuntime = await import('../consent/consentRuntime');
    const analytics = await import('./analytics');

    consentRuntime.acceptAllConsent();
    globalThis.window.gtag.mockClear();

    const result = analytics.trackEvent('landing_view', {
      pathname: '/',
    });

    expect(result?.name).toBe('landing_view');
    expect(globalThis.window.gtag).toHaveBeenCalledWith('event', 'landing_view', expect.objectContaining({
      pathname: '/',
      debug_mode: true,
    }));
    expect(analytics.getTrackedEvents()).toHaveLength(1);
  });

  it('suppresses immediate strict-mode duplicates for mount-driven screen events', async () => {
    const consentRuntime = await import('../consent/consentRuntime');
    const analytics = await import('./analytics');

    consentRuntime.acceptAllConsent();
    globalThis.window.gtag.mockClear();

    const firstResult = analytics.trackEvent('landing_view', {
      pathname: '/',
    });
    const duplicateResult = analytics.trackEvent('landing_view', {
      pathname: '/',
    });

    expect(firstResult?.name).toBe('landing_view');
    expect(duplicateResult).toBeNull();
    expect(getGtagEventCalls()).toHaveLength(1);
    expect(analytics.getTrackedEvents()).toHaveLength(1);
  });

  it('keeps real follow-up business events outside the duplicate guard', async () => {
    const consentRuntime = await import('../consent/consentRuntime');
    const analytics = await import('./analytics');

    consentRuntime.acceptAllConsent();
    globalThis.window.gtag.mockClear();

    analytics.trackEvent('checkout_started', {
      source: 'premium_screen',
      destination: 'paddle_checkout',
    });
    analytics.trackEvent('checkout_started', {
      source: 'premium_screen',
      destination: 'paddle_checkout',
    });

    expect(getGtagEventCalls()).toHaveLength(2);
    expect(analytics.getTrackedEvents()).toHaveLength(2);
  });
});
