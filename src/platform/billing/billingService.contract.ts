import type { PlatformServiceAdapter } from '../serviceAdapter';

import type {
  RevenueCatBillingInterval,
  RevenueCatNativeConfiguration,
  RevenueCatNativeOperationResult,
  RevenueCatNativePlan,
  RevenueCatNativePlansResult,
} from '@/lib/billing/revenueCatNativeModel';

type PaddleBillingModule = typeof import('@/lib/firebase/paddleBilling');
type BillingRuntimeModule = typeof import('@/lib/billing/billingRuntime');

export type WebBillingProviderImplementation = Pick<
  PaddleBillingModule,
  | 'ensurePaddleCustomerProfile'
  | 'createPremiumCheckoutIntent'
  | 'openPremiumCheckout'
  | 'syncPaddleBillingState'
  | 'createPremiumPortalSession'
>;

export type NativeBillingProviderImplementation = Readonly<{
  getConfiguration(): RevenueCatNativeConfiguration;
  configureForUser(appUserId: string): Promise<void>;
  resetUser(): Promise<void>;
  getPlans(appUserId: string): Promise<RevenueCatNativePlansResult>;
  purchasePackage(input: {
    interval: RevenueCatBillingInterval;
    appUserId: string;
  }): Promise<RevenueCatNativeOperationResult>;
  restorePurchases(input: {
    appUserId: string;
  }): Promise<RevenueCatNativeOperationResult>;
}>;

export type BillingRuntimeImplementation = Readonly<{
  BILLING_PROVIDERS: BillingRuntimeModule['BILLING_PROVIDERS'];
  getBillingRuntimePolicy(): Readonly<Record<string, unknown>>;
}>;

export type BillingServiceImplementation = Readonly<{
  runtime: BillingRuntimeImplementation;
  provider: WebBillingProviderImplementation;
}>;

export type NativeBillingServiceImplementation = Readonly<{
  runtime: BillingRuntimeImplementation;
  provider: NativeBillingProviderImplementation;
}>;

export type BillingService = PlatformServiceAdapter<BillingServiceImplementation>;
export type NativeBillingService = PlatformServiceAdapter<NativeBillingServiceImplementation>;

export type {
  RevenueCatBillingInterval,
  RevenueCatNativePlan,
  RevenueCatNativeConfiguration,
  RevenueCatNativeOperationResult,
  RevenueCatNativePlansResult,
};
