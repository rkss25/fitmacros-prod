export const billingArticle = {
  id: 'billing',
  title: 'Billing',
  category: 'Billing',
  summary: 'Starter notes for Premium entitlement paths across web/PWA and native shells.',
  keywords: ['billing', 'premium', 'paddle', 'revenuecat', 'entitlement', 'restore purchases'],
  sections: [
    {
      id: 'billing-boundaries',
      title: 'Billing boundaries',
      body: [
        {
          type: 'paragraph',
          text: 'Billing documentation belongs here, but this wiki implementation does not change Paddle, RevenueCat, entitlement sync, checkout, portal, restore purchases, or native billing behavior.',
        },
        {
          type: 'note',
          title: 'Pending documentation',
          text: 'Document exact Premium entitlement flow only after reviewing the billing services, selectors, Firebase Functions, and current dashboard notes in the active repo.',
        },
      ],
    },
  ],
};
