import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { HapticsService, HapticsServiceImplementation } from './hapticsService.contract';

const implementation: HapticsServiceImplementation = Object.freeze({
  async trigger() {
    // Web has no required haptic equivalent; product feedback remains visual/audible where already implemented.
  },
});

const hapticsService: HapticsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'haptics',
    provider: 'web-noop',
    mode: 'noop',
    available: true,
    reason: 'Haptics are an optional native enhancement and intentionally no-op on web.',
  }),
  implementation,
});

export default hapticsService;
