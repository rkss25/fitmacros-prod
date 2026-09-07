import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

const originalWindow = globalThis.window;
const originalNavigator = globalThis.navigator;
const originalFetch = globalThis.fetch;

beforeEach(() => {
  vi.resetModules();

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      location: {
        origin: 'https://fitmacros.app',
        pathname: '/test',
      },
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

describe('observability transport', () => {
  it('publishes through the configured platform-neutral observability sink without importing a provider', async () => {
    const captureConfiguredObservabilityRecord = vi.fn(() => true);
    vi.doMock('../../platform/observability/observabilitySink', () => ({
      captureConfiguredObservabilityRecord,
    }));

    const transport = await import('./transport');
    const record = transport.publishObservabilityRecord(
      'error',
      { message: 'captured error' },
      { area: 'phase1j-test' }
    );

    expect(captureConfiguredObservabilityRecord).toHaveBeenCalledTimes(1);
    expect(captureConfiguredObservabilityRecord).toHaveBeenCalledWith(record);
  });

  it('publishes and stores a local observability record', async () => {
    const transport = await import('./transport');

    const record = transport.publishObservabilityRecord(
      'analytics',
      { name: 'test_event' },
      { area: 'test' }
    );

    expect(record.type).toBe('analytics');
    expect(record.payload.name).toBe('test_event');
    expect(record.context.area).toBe('test');
    expect(transport.getObservabilityRecords('analytics')).toHaveLength(1);
  });


  it('uses credentialless fetch for cross-origin remote ingest', async () => {
    vi.doMock('../config/runtimeConfig', () => ({
      runtimeConfig: {
        app: {
          env: 'staging',
          version: 'test',
        },
        observability: {
          ingestUrl: 'https://us-central1-fitmacros-219b1.cloudfunctions.net/ingestObservabilityRecord',
        },
      },
    }));

    const transport = await import('./transport');

    transport.publishObservabilityRecord(
      'error',
      { message: 'test remote delivery' },
      { area: 'test' }
    );

    expect(globalThis.navigator.sendBeacon).not.toHaveBeenCalled();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-219b1.cloudfunctions.net/ingestObservabilityRecord',
      expect.objectContaining({
        credentials: 'omit',
        keepalive: true,
        method: 'POST',
      })
    );
  });

  it('keeps noisy repeated remote records local after the per-minute threshold', async () => {
    vi.doMock('../config/runtimeConfig', () => ({
      runtimeConfig: {
        app: {
          env: 'staging',
          version: 'test',
        },
        observability: {
          ingestUrl: 'https://us-central1-fitmacros-219b1.cloudfunctions.net/ingestObservabilityRecord',
        },
      },
    }));

    const transport = await import('./transport');

    for (let i = 0; i < 12; i += 1) {
      transport.publishObservabilityRecord(
        'error',
        { message: 'repeat failure' },
        { area: 'test', route: '/same-route' }
      );
    }

    expect(transport.getObservabilityRecords('error')).toHaveLength(12);
    expect(globalThis.fetch).toHaveBeenCalledTimes(10);
  });

});

// FILE: /src/lib/observability/transport.test.js
