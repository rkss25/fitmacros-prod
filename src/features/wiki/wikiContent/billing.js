export const billingArticle = {
  id: 'billing',
  title: 'Billing',
  category: 'Billing',
  summary: 'Current billing runtime split between Paddle, RevenueCat, and the shared Firebase entitlement read path.',
  keywords: ['billing', 'premium', 'paddle', 'revenuecat', 'entitlement', 'restore purchases'],
  sections: [
    {
      id: 'billing-runtime-policy',
      title: 'Billing runtime policy',
      body: [
        {
          type: 'table',
          columns: ['Runtime', 'Checkout provider', 'Verified notes'],
          rows: [
            ['Web / PWA', 'Paddle', 'Web checkout and Paddle portal remain available only outside native Capacitor runtime.'],
            ['Native iOS / Android', 'RevenueCat', 'Native runtime blocks Paddle checkout/portal and prepares app-store billing through RevenueCat.'],
            ['Entitlement source', 'Firebase Firestore', 'Shared Premium access still resolves from users/{uid}/entitlements/premium.'],
          ],
        },
      ],
    },
    {
      id: 'revenuecat-public-config',
      title: 'RevenueCat public config',
      body: [
        {
          type: 'paragraph',
          text: 'The current public config helper uses offeringId default, entitlementId premium, monthly package $rc_monthly, and annual package $rc_annual. A test-store public key can be used, otherwise the config expects platform-specific iOS and Android public SDK keys.',
        },
      ],
    },
    {
      id: 'billing-boundaries',
      title: 'Billing boundaries',
      body: [
        {
          type: 'note',
          title: 'Important boundary',
          text: 'RevenueCat purchase or restore actions may refresh local billing state, but the durable account-wide unlock still depends on the backend-owned Firestore entitlement document. Backend RevenueCat sync remains a separate phase.',
        },
      ],
    },
  ],
};
