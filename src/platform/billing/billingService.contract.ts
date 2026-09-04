import type { PlatformServiceAdapter } from '../serviceAdapter';

type PaddleBillingModule = typeof import('@/lib/firebase/paddleBilling');
type BillingRuntimeModule = typeof import('@/lib/billing/billingRuntime');

export type BillingServiceImplementation = Readonly<{
  runtime: Pick<
    BillingRuntimeModule,
    'BILLING_PROVIDERS' | 'getBillingRuntimePolicy'
  >;
  provider: Pick<
    PaddleBillingModule,
    | 'ensurePaddleCustomerProfile'
    | 'createPremiumCheckoutIntent'
    | 'openPremiumCheckout'
    | 'syncPaddleBillingState'
    | 'createPremiumPortalSession'
  >;
}>;

export type BillingService = PlatformServiceAdapter<BillingServiceImplementation>;
