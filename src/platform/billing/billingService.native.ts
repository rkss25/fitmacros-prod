import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { BillingService } from './billingService.contract';

const billingService: BillingService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'billing',
    provider: 'revenuecat-react-native',
    mode: 'pending',
    available: false,
    reason: 'RevenueCat React Native SDK integration is intentionally deferred to the approved native-provider phase; no legacy mobile billing runtime enters the Expo native bundle.',
  }),
  implementation: null,
});

export default billingService;
