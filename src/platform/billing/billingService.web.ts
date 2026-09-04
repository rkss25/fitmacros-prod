import { BILLING_PROVIDERS, getBillingRuntimePolicy } from '@/lib/billing/billingRuntime';
import {
  createPremiumCheckoutIntent,
  createPremiumPortalSession,
  ensurePaddleCustomerProfile,
  openPremiumCheckout,
  syncPaddleBillingState,
} from '@/lib/firebase/paddleBilling';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { BillingService, BillingServiceImplementation } from './billingService.contract';

const implementation: BillingServiceImplementation = Object.freeze({
  runtime: Object.freeze({
    BILLING_PROVIDERS,
    getBillingRuntimePolicy,
  }),
  provider: Object.freeze({
    ensurePaddleCustomerProfile,
    createPremiumCheckoutIntent,
    openPremiumCheckout,
    syncPaddleBillingState,
    createPremiumPortalSession,
  }),
});

const billingService: BillingService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'billing',
    provider: 'paddle',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default billingService;
