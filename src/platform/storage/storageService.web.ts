import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { KeyValueStorageImplementation, StorageService } from './storageService.contract';

const implementation: KeyValueStorageImplementation = Object.freeze({
  async getItem(key) {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  async setItem(key, value) {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      // Storage is best-effort at this boundary; callers retain product-level fallback behavior.
    }
  },
  async removeItem(key) {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Storage is best-effort at this boundary; callers retain product-level fallback behavior.
    }
  },
});

const storageService: StorageService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'storage',
    provider: 'web-local-storage',
    mode: 'active',
    available: typeof globalThis.localStorage !== 'undefined',
    reason: typeof globalThis.localStorage === 'undefined' ? 'Browser localStorage is unavailable in this runtime.' : '',
  }),
  implementation,
});

export default storageService;
