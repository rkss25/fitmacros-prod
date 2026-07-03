export const screensArticle = {
  id: 'screens',
  title: 'Screens',
  category: 'Screens',
  summary: 'Authenticated and public screen inventory for future screen-level documentation.',
  keywords: ['today', 'quick log', 'meals', 'history', 'insights', 'more', 'profile', 'premium', 'admin'],
  sections: [
    {
      id: 'authenticated-screens',
      title: 'Authenticated screens',
      body: [
        {
          type: 'paragraph',
          text: 'The main authenticated app currently uses route-backed tabs and hidden destinations for core workflows and protected operations.',
        },
        {
          type: 'list',
          items: [
            'Today: daily tracking dashboard.',
            'History: prior logged days and adjustments.',
            'Quick Log: fast food entry workflows.',
            'Meals: reusable templates and meal library.',
            'Insights: trends and analysis.',
            'More/Profile/Premium/Admin: account, support, plan, and admin operations.',
          ],
        },
      ],
    },
    {
      id: 'screen-docs-pending',
      title: 'Detailed screen notes pending',
      body: [
        {
          type: 'note',
          title: 'Pending documentation',
          text: 'Detailed per-screen behavior, shared component ownership, and known constraints should be expanded from code review rather than memory.',
        },
      ],
    },
  ],
};
