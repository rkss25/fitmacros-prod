export const billingArticle = {
  id: 'billing',
  title: 'Billing',
  category: 'Billing',
  summary: 'Current Premium access architecture across Paddle web checkout, RevenueCat native preparation, and the shared Firebase entitlement read path.',
  keywords: ['billing', 'premium', 'paddle', 'revenuecat', 'entitlement', 'restore purchases'],
  sections: [
    {
      id: 'provider-split',
      title: 'Provider split',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros currently separates checkout provider from entitlement source. Web/PWA checkout stays with Paddle. Native iOS/Android purchase preparation uses RevenueCat. The durable app-wide unlock is still read from the Firebase entitlement document, which means UI purchase results should not directly grant permanent access without backend entitlement sync.',
        },
        {
          type: 'table',
          columns: ['Runtime', 'Checkout provider', 'Entitlement source', 'Current boundary'],
          rows: [
            ['Browser / PWA', 'Paddle', 'users/{uid}/entitlements/premium', 'Paddle checkout and portal are allowed outside native runtime.'],
            ['Capacitor iOS / Android', 'RevenueCat', 'users/{uid}/entitlements/premium', 'Paddle checkout/portal are blocked; native purchase/restore can refresh account state but backend sync is still a separate phase.'],
          ],
        },
      ],
    },
    {
      id: 'runtime-policy',
      title: 'Runtime policy',
      body: [
        {
          type: 'paragraph',
          text: 'The billing runtime policy determines whether the current runtime can use Paddle checkout, Paddle portal, or native RevenueCat purchase flows. This prevents native builds from opening web checkout flows that would violate app-store expectations.',
        },
        {
          type: 'code',
          text: 'src/lib/billing/billingRuntime.js → getBillingRuntimePolicy()\nwebBillingProvider: paddle\nnativeBillingProvider: revenuecat\nentitlementProvider: firebase_firestore',
        },
      ],
    },
    {
      id: 'revenuecat-config',
      title: 'RevenueCat config',
      body: [
        {
          type: 'paragraph',
          text: 'The RevenueCat public config helper reads environment-backed keys and applies approved defaults for the Test Store setup. It also reports missing keys instead of pretending native billing is configured when the platform key/package setup is incomplete.',
        },
        {
          type: 'table',
          columns: ['Config value', 'Current default / expectation'],
          rows: [
            ['Offering', 'default'],
            ['Entitlement', 'premium'],
            ['Monthly package', '$rc_monthly'],
            ['Annual package', '$rc_annual'],
            ['Test Store key', 'Used when VITE_REVENUECAT_TEST_STORE_API_KEY is present.'],
            ['Platform keys', 'iOS and Android public SDK keys are required when not using Test Store.'],
          ],
        },
      ],
    },
    {
      id: 'entitlement-read-path',
      title: 'Entitlement read path',
      body: [
        {
          type: 'paragraph',
          text: 'Premium access is normalized from users/{uid}/entitlements/premium. The billing repository reads the document, normalizes active/status/plan/provider fields, and the billing store interprets that state for feature gating. This is why checkout UI and feature access should remain separated.',
        },
        {
          type: 'note',
          title: 'Do not bypass this',
          text: 'A successful native purchase button result should not permanently unlock the app by itself. Durable access must flow through the entitlement source so web, PWA, iOS, and Android stay consistent for the same account.',
        },
      ],
    },
  ],
};
