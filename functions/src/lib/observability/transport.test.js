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
});

// FILE: /src/lib/observability/transport.test.js
