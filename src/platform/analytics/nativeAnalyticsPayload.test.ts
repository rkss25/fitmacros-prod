import { describe, expect, it } from 'vitest';
import { normalizeNativeAnalyticsParams } from './nativeAnalyticsPayload';

describe('normalizeNativeAnalyticsParams', () => {
  it('keeps Firebase-safe scalars and never forwards userId as an event parameter', () => {
    expect(normalizeNativeAnalyticsParams({ userId: 'uid', count: 2, ok: true, route: '/today' })).toEqual({ count: 2, ok: true, route: '/today' });
  });
});
