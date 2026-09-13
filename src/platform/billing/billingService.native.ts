import {
  BILLING_PROVIDERS,
  buildNativeBillingRuntimePolicy,
} from '@/lib/billing/billingRuntime';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type {
  NativeBillingService,
  NativeBillingServiceImplementation,
} from './billingService.contract';
import {
  configureRevenueCatForUser,
  getRevenueCatNativeConfiguration,
  getRevenueCatNativePlans,
  purchaseRevenueCatNativePackage,
  resetRevenueCatUser,
  restoreRevenueCatNativePurchases,
} from './revenueCatBilling.native';

const nativeConfiguration = getRevenueCatNativeConfiguration();

const implementation: NativeBillingServiceImplementation = Object.freeze({
  runtime: Object.freeze({
    BILLING_PROVIDERS,
    getBillingRuntimePolicy: () => buildNativeBillingRuntimePolicy({
      platform: nativeConfiguration.platform,
      configured: nativeConfiguration.configured,
      missingKeys: nativeConfiguration.missingKeys,
      usesTestStore: nativeConfiguration.usesTestStore,
    }),
  }),
  provider: Object.freeze({
    getConfiguration: getRevenueCatNativeConfiguration,
    configureForUser: configureRevenueCatForUser,
    resetUser: resetRevenueCatUser,
    getPlans: getRevenueCatNativePlans,
    purchasePackage: purchaseRevenueCatNativePackage,
    restorePurchases: restoreRevenueCatNativePurchases,
  }),
});

const billingService: NativeBillingService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'billing',
    provider: 'revenuecat-react-native',
    mode: nativeConfiguration.configured ? 'active' : 'pending',
    available: nativeConfiguration.configured,
    reason: nativeConfiguration.configured
      ? 'RevenueCat React Native billing is configured for this native build.'
      : nativeConfiguration.testStoreBlocked
        ? 'Production native billing requires platform-specific RevenueCat public SDK keys.'
        : `RevenueCat native billing configuration is incomplete: ${nativeConfiguration.missingKeys.join(', ') || 'native configuration unavailable'}.`,
  }),
  implementation,
});

export default billingService;
