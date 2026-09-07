import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { ObservabilityService } from './observabilityService.contract';

const observabilityService: ObservabilityService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'observability',
    provider: 'native-observability-pending',
    mode: 'pending',
    available: false,
    reason: 'Native crash/diagnostic provider wiring is intentionally deferred; the browser Sentry runtime must not enter Expo native bundles.',
  }),
  implementation: null,
});

export default observabilityService;
