import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { HapticsService } from './hapticsService.contract';

const hapticsService: HapticsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'haptics',
    provider: 'expo-haptics',
    mode: 'pending',
    available: false,
    reason: 'expo-haptics is intentionally not installed until the native interaction checkpoint that requires it.',
  }),
  implementation: null,
});

export default hapticsService;
