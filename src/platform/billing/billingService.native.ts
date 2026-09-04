import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { BillingService } from './billingService.contract';

const billingService: BillingService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'billing',
    provider: 'revenuecat-react-native',
    mode: 'pending',
    available: false,
    reason: 'RevenueCat React Native SDK integration is intentionally deferred; the current Capacitor RevenueCat provider must not enter the Expo native bundle.',
  }),
  implementation: null,
});

export default billingService;
