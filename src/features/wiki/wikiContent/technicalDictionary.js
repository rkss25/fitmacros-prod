export const technicalDictionaryArticle = {
  id: 'technical-dictionary',
  title: 'Technical dictionary',
  category: 'Technical Dictionary',
  summary: 'Shared vocabulary for route names, stores, components, and internal implementation terms.',
  keywords: ['dictionary', 'routes', 'stores', 'components', 'selectors', 'route manifest'],
  sections: [
    {
      id: 'route-vocabulary',
      title: 'Route vocabulary',
      body: [
        {
          type: 'table',
          columns: ['Term', 'Starter definition'],
          rows: [
            ['Protected route', 'An authenticated app route that is not part of public SEO or sitemap output.'],
            ['Hidden app destination', 'An authenticated screen reachable from app UI but not listed in the bottom navigation.'],
            ['More context screen', 'An authenticated More-owned support/legal/account surface that maps to a browser path.'],
          ],
        },
      ],
    },
    {
      id: 'dictionary-expansion',
      title: 'Dictionary expansion',
      body: [
        {
          type: 'note',
          title: 'Pending documentation',
          text: 'Future entries should include exact file names, store selectors, route keys, and feature owners after each term is verified against code.',
        },
      ],
    },
  ],
};
