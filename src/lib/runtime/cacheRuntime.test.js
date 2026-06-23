import { describe, expect, it } from 'vitest';

import {
  cacheScopes,
  createCacheRuntime,
  createPersistentCacheAdapter,
} from './cacheRuntime';

function createMockStorage() {
  const state = new Map();

  return {
    getItem(key) {
      return state.has(key) ? state.get(key) : null;
    },
    setItem(key, value) {
      state.set(key, value);
    },
    removeItem(key) {
      state.delete(key);
    },
  };
}

describe('cacheRuntime', () => {
  it('returns cached values within the configured TTL', async () => {
    let currentTime = 1_000;
    let fetchCount = 0;
    const runtime = createCacheRuntime({
      now: () => currentTime,
    });

    const firstResult = await runtime.getCachedOrFetch({
      key: 'public:features',
      scope: cacheScopes.publicPage,
      ttlMs: 5_000,
      fetcher: async () => {
        fetchCount += 1;
        return { sectionCount: 3 };
      },
    });

    currentTime += 1_000;

    const secondResult = await runtime.getCachedOrFetch({
      key: 'public:features',
      scope: cacheScopes.publicPage,
      ttlMs: 5_000,
      fetcher: async () => {
        fetchCount += 1;
        return { sectionCount: 4 };
      },
    });

    expect(firstResult.source).toBe('fetch');
    expect(secondResult.source).toBe('cache');
    expect(secondResult.value).toEqual({ sectionCount: 3 });
    expect(fetchCount).toBe(1);
  });

  it('refetches values after TTL expiry', async () => {
    let currentTime = 1_000;
    let fetchCount = 0;
    const runtime = createCacheRuntime({
      now: () => currentTime,
    });

    await runtime.getCachedOrFetch({
      key: 'metadata:home',
      scope: cacheScopes.publicMetadata,
      ttlMs: 1_000,
      fetcher: async () => {
        fetchCount += 1;
        return { title: `Home ${fetchCount}` };
      },
    });

    currentTime += 1_001;

    const result = await runtime.getCachedOrFetch({
      key: 'metadata:home',
      scope: cacheScopes.publicMetadata,
      ttlMs: 1_000,
      fetcher: async () => {
        fetchCount += 1;
        return { title: `Home ${fetchCount}` };
      },
    });

    expect(result.source).toBe('fetch');
    expect(result.value).toEqual({ title: 'Home 2' });
    expect(fetchCount).toBe(2);
  });

  it('deduplicates concurrent fetches for the same key', async () => {
    let fetchCount = 0;
    const runtime = createCacheRuntime();

    const [firstResult, secondResult] = await Promise.all([
      runtime.getCachedOrFetch({
        key: 'lookup:country-codes',
        scope: cacheScopes.runtimeLookup,
        ttlMs: 5_000,
        fetcher: async () => {
          fetchCount += 1;
          return ['AE', 'SA'];
        },
      }),
      runtime.getCachedOrFetch({
        key: 'lookup:country-codes',
        scope: cacheScopes.runtimeLookup,
        ttlMs: 5_000,
        fetcher: async () => {
          fetchCount += 1;
          return ['AE', 'SA'];
        },
      }),
    ]);

    expect(firstResult.value).toEqual(['AE', 'SA']);
    expect(secondResult.value).toEqual(['AE', 'SA']);
    expect(fetchCount).toBe(1);
  });

  it('invalidates non-public runtime scopes on user-state transitions', async () => {
    const runtime = createCacheRuntime();

    runtime.set('lookup:units', ['metric', 'imperial'], {
      scope: cacheScopes.runtimeLookup,
      ttlMs: 5_000,
    });
    runtime.set('public:pricing', { tierCount: 2 }, {
      scope: cacheScopes.publicPage,
      ttlMs: 5_000,
    });

    runtime.invalidateUserScopedCaches();

    expect(runtime.get('lookup:units', { scope: cacheScopes.runtimeLookup })).toBeUndefined();
    expect(runtime.get('public:pricing', { scope: cacheScopes.publicPage })).toEqual({
      tierCount: 2,
    });
  });

  it('rejects forbidden auth-sensitive cache scopes', () => {
    const runtime = createCacheRuntime();

    expect(() =>
      runtime.set('auth:user', { userId: 'abc' }, {
        scope: 'auth_state',
        ttlMs: 5_000,
      })
    ).toThrow(/forbidden/i);
  });

  it('can persist explicitly allowed entries through a storage adapter', async () => {
    const storage = createMockStorage();
    const runtime = createCacheRuntime({
      persistentAdapter: createPersistentCacheAdapter({
        storage,
        namespace: 'fitmacros_cache_test',
      }),
    });

    const fetchResult = await runtime.getCachedOrFetch({
      key: 'public:support',
      scope: cacheScopes.publicPage,
      ttlMs: 5_000,
      persistent: true,
      fetcher: async () => ({ heading: 'Support' }),
    });

    const rehydratedRuntime = createCacheRuntime({
      persistentAdapter: createPersistentCacheAdapter({
        storage,
        namespace: 'fitmacros_cache_test',
      }),
    });

    const cachedResult = await rehydratedRuntime.getCachedOrFetch({
      key: 'public:support',
      scope: cacheScopes.publicPage,
      ttlMs: 5_000,
      persistent: true,
      fetcher: async () => ({ heading: 'Changed' }),
    });

    expect(fetchResult.source).toBe('fetch');
    expect(cachedResult.source).toBe('cache');
    expect(cachedResult.value).toEqual({ heading: 'Support' });
  });
});
