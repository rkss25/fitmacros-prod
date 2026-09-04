import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AnalyticsService } from './analyticsService.contract';

const analyticsService: AnalyticsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'analytics',
    provider: 'native-analytics-pending',
    mode: 'pending',
    available: false,
    reason: 'Native analytics/crash provider wiring is intentionally deferred so GA4 browser runtime never initializes in native bundles.',
  }),
  implementation: null,
});

export default analyticsService;
