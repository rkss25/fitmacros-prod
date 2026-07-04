export const technicalDictionaryArticle = {
  id: 'technical-dictionary',
  title: 'Technical Dictionary',
  category: 'Technical Dictionary',
  summary: 'Shared implementation vocabulary for routes, stores, selectors, and hidden app concepts.',
  keywords: ['dictionary', 'routes', 'stores', 'selectors', 'hidden destinations', 'claims'],
  sections: [
    {
      id: 'routing-vocabulary',
      title: 'Routing Vocabulary',
      body: [
        {
          type: 'table',
          columns: ['Term', 'Verified meaning'],
          rows: [
            ['Protected route', 'An authenticated app route produced by createProtectedRoute and intentionally excluded from SEO/sitemap surfaces.'],
            ['Hidden app destination', 'A protected route not shown in the bottom navigation, such as Admin, Wiki, or the Simulator.'],
            ['App tab key', 'The logical key used in appRouteByTab and active-tab state, such as dashboard, quickLog, or wiki.'],
            ['Public utility route', 'A public browser path that exists for support or resolution behavior but is intentionally noindex.'],
          ],
        },
      ],
    },
    {
      id: 'state-and-selector-vocabulary',
      title: 'State and Selector Vocabulary',
      body: [
        {
          type: 'list',
          items: [
            'Selectors are the preferred way for screens to read store state or bound actions.',
            'Admin access is determined through auth store selectors that expose server-issued custom claims.',
            'UI stores own navigation state such as the active app tab, while feature stores own domain-specific data.',
          ],
        },
      ],
    },
    {
      id: 'repository-and-runner-vocabulary',
      title: 'Repository and Runner Vocabulary',
      body: [
        {
          type: 'paragraph',
          text: 'Firebase repository files under src/lib/firebase/ encapsulate database and function access. The operation runner layer provides a standardized read/write wrapper with priorities, retry policy, and stale-data handling instead of having each screen or store implement raw Firestore calls independently.',
        },
      ],
    },
  ],
};
