import AsyncStorage from '@react-native-async-storage/async-storage';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { KeyValueStorageImplementation, StorageService } from './storageService.contract';

const implementation: KeyValueStorageImplementation = Object.freeze({
  async getItem(key) {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Non-sensitive native persistence is best-effort. Product state retains
      // Firestore-backed fallbacks where the data is authoritative.
    }
  },
  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // Best-effort cleanup only.
    }
  },
});

const storageService: StorageService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'storage',
    provider: 'async-storage',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default storageService;
