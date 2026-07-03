export const dataModelArticle = {
  id: 'data-model',
  title: 'Data model',
  category: 'Data Model',
  summary: 'Placeholder for Firestore, Storage, profile, food-entry, template, and entitlement documentation.',
  keywords: ['firestore', 'storage', 'profile', 'food entries', 'templates', 'entitlements', 'account deletion'],
  sections: [
    {
      id: 'data-model-policy',
      title: 'Data model policy',
      body: [
        {
          type: 'paragraph',
          text: 'This wiki should never store secrets, private keys, full environment values, or real user data. Data-model paths should be documented only after they are verified in code, rules, or approved operational docs.',
        },
      ],
    },
    {
      id: 'data-model-topics',
      title: 'Planned data-model topics',
      body: [
        {
          type: 'list',
          items: [
            'Profile records and onboarding state.',
            'Daily summaries and food entries.',
            'Meal templates and auto-log settings.',
            'Premium entitlement records.',
            'Account deletion request/status records.',
          ],
        },
      ],
    },
  ],
};
