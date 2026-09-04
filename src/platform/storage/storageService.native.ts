import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { StorageService } from './storageService.contract';

const storageService: StorageService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'storage',
    provider: 'async-storage-secure-store',
    mode: 'pending',
    available: false,
    reason: 'AsyncStorage/SecureStore are not installed in this checkpoint; native persistence is intentionally deferred behind this contract.',
  }),
  implementation: null,
});

export default storageService;
