const ALLOWED_CACHE_SCOPES = Object.freeze({
  publicPage: 'public_page',
  publicMetadata: 'public_metadata',
  runtimeLookup: 'runtime_lookup',
});

const FORBIDDEN_CACHE_SCOPES = new Set([
  'auth_state',
  'onboarding_gate',
  'premium_entitlement',
  'protected_route_access',
  'billing_state',
  'user_session',
]);

function canUseStorage(storage) {
  return Boolean(storage && typeof storage.getItem === 'function');
}

function normalizeCacheScope(scope) {
  return typeof scope === 'string' && scope.trim() ? scope.trim() : ALLOWED_CACHE_SCOPES.runtimeLookup;
}

function assertCacheableScope(scope) {
  const normalizedScope = normalizeCacheScope(scope);

  if (FORBIDDEN_CACHE_SCOPES.has(normalizedScope)) {
    throw new Error(
      `Cache scope "${normalizedScope}" is forbidden because FitMacros does not trust cached auth, onboarding, premium, billing, or protected-route state as a source of truth.`
    );
  }

  if (!Object.values(ALLOWED_CACHE_SCOPES).includes(normalizedScope)) {
    throw new Error(
      `Unsupported cache scope "${normalizedScope}". Allowed scopes: ${Object.values(ALLOWED_CACHE_SCOPES).join(', ')}.`
    );
  }

  return normalizedScope;
}

function normalizeTtlMs(ttlMs) {
  if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
    throw new Error('Cache TTL must be a positive finite number of milliseconds.');
  }

  return ttlMs;
}

function buildEntry({ key, scope, ttlMs, value, now }) {
  return {
    key,
    scope,
    ttlMs,
    value,
    createdAt: now,
    expiresAt: now + ttlMs,
  };
}

function isExpired(entry, now) {
  return !entry || !Number.isFinite(entry.expiresAt) || entry.expiresAt <= now;
}

function buildStorageKey(namespace, key) {
  return `${namespace}:${key}`;
}

function createPersistentCacheAdapter({
  storage = typeof window !== 'undefined' ? window.sessionStorage : null,
  namespace = 'fitmacros_cache_v1',
} = {}) {
  return {
    read(key) {
      if (!canUseStorage(storage)) {
        return null;
      }

      try {
        const raw = storage.getItem(buildStorageKey(namespace, key));
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    write(key, entry) {
      if (!canUseStorage(storage)) {
        return false;
      }

      try {
        storage.setItem(buildStorageKey(namespace, key), JSON.stringify(entry));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      if (!canUseStorage(storage)) {
        return false;
      }

      try {
        storage.removeItem(buildStorageKey(namespace, key));
        return true;
      } catch {
        return false;
      }
    },
  };
}

export function createCacheRuntime({
  now = () => Date.now(),
  persistentAdapter = null,
} = {}) {
  const cache = new Map();
  const pendingFetches = new Map();

  function getEntry(key, options = {}) {
    const normalizedKey = String(key || '');
    const scope = assertCacheableScope(options.scope);
    const currentTime = now();
    const cachedEntry = cache.get(normalizedKey);

    if (cachedEntry && cachedEntry.scope === scope) {
      if (!isExpired(cachedEntry, currentTime)) {
        return cachedEntry;
      }

      cache.delete(normalizedKey);
      persistentAdapter?.remove(normalizedKey);
    }

    const persistentEntry = persistentAdapter?.read(normalizedKey);

    if (!persistentEntry || persistentEntry.scope !== scope) {
      return null;
    }

    if (isExpired(persistentEntry, currentTime)) {
      persistentAdapter?.remove(normalizedKey);
      return null;
    }

    cache.set(normalizedKey, persistentEntry);
    return persistentEntry;
  }

  function setEntry(key, value, options = {}) {
    const normalizedKey = String(key || '');
    const scope = assertCacheableScope(options.scope);
    const ttlMs = normalizeTtlMs(options.ttlMs);
    const entry = buildEntry({
      key: normalizedKey,
      scope,
      ttlMs,
      value,
      now: now(),
    });

    cache.set(normalizedKey, entry);

    if (options.persistent) {
      persistentAdapter?.write(normalizedKey, entry);
    }

    return entry;
  }

  function invalidate(key) {
    const normalizedKey = String(key || '');
    cache.delete(normalizedKey);
    persistentAdapter?.remove(normalizedKey);
  }

  function invalidateScope(scope) {
    const normalizedScope = assertCacheableScope(scope);

    cache.forEach((entry, key) => {
      if (entry.scope === normalizedScope) {
        cache.delete(key);
        persistentAdapter?.remove(key);
      }
    });
  }

  function invalidateUserScopedCaches() {
    Object.values(ALLOWED_CACHE_SCOPES).forEach((scope) => {
      if (scope === ALLOWED_CACHE_SCOPES.publicPage || scope === ALLOWED_CACHE_SCOPES.publicMetadata) {
        return;
      }

      invalidateScope(scope);
    });
  }

  async function getCachedOrFetch({
    key,
    scope = ALLOWED_CACHE_SCOPES.runtimeLookup,
    ttlMs,
    persistent = false,
    fetcher,
  }) {
    if (typeof fetcher !== 'function') {
      throw new Error('Cache fetcher must be a function.');
    }

    const existingEntry = getEntry(key, { scope });

    if (existingEntry) {
      return {
        value: existingEntry.value,
        source: 'cache',
        entry: existingEntry,
      };
    }

    const normalizedKey = String(key || '');

    if (pendingFetches.has(normalizedKey)) {
      return pendingFetches.get(normalizedKey);
    }

    const pendingPromise = Promise.resolve()
      .then(() => fetcher())
      .then((value) => {
        const entry = setEntry(normalizedKey, value, {
          scope,
          ttlMs,
          persistent,
        });

        return {
          value,
          source: 'fetch',
          entry,
        };
      })
      .finally(() => {
        pendingFetches.delete(normalizedKey);
      });

    pendingFetches.set(normalizedKey, pendingPromise);
    return pendingPromise;
  }

  return {
    get(key, options = {}) {
      return getEntry(key, options)?.value;
    },
    set(key, value, options = {}) {
      return setEntry(key, value, options).value;
    },
    getEntry,
    getCachedOrFetch,
    invalidate,
    invalidateScope,
    invalidateUserScopedCaches,
    clear() {
      cache.forEach((entry, key) => {
        persistentAdapter?.remove(key);
      });
      cache.clear();
      pendingFetches.clear();
    },
  };
}

export const cacheScopes = ALLOWED_CACHE_SCOPES;
export const forbiddenCacheScopes = Object.freeze(Array.from(FORBIDDEN_CACHE_SCOPES));
export { createPersistentCacheAdapter };
