export const productOverviewArticle = {
  id: 'product-overview',
  title: 'Product overview',
  category: 'Product Overview',
  summary: 'What fitmacros is, how the product is grouped, and how this documentation should be maintained.',
  keywords: ['fitmacros', 'overview', 'product', 'public', 'authenticated', 'admin'],
  sections: [
    {
      id: 'what-fitmacros-is',
      title: 'What fitmacros is',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros is a nutrition tracking product built around calorie and macro logging, reusable meals, historical review, insights, and premium planning tools. The repo currently targets web/PWA first and maintains an in-progress Capacitor shell for future iOS and Android release paths.',
        },
        {
          type: 'list',
          items: [
            'The product prioritizes repeatable daily tracking rather than a broad social or recipe-discovery app model.',
            'The authenticated shell starts from Today and keeps core logging routes close to the user through the fixed app navigation system.',
            'Premium capability exists as a separate product layer, while the admin layer stays hidden and claim-gated.',
          ],
        },
      ],
    },
    {
      id: 'product-surface-map',
      title: 'Product surface map',
      body: [
        {
          type: 'table',
          columns: ['Surface', 'What it contains', 'Verified owner'],
          rows: [
            ['Public site', 'Marketing, pricing, support, articles, legal, and resolver routes.', 'src/app/seo/routeManifest.js'],
            ['Authenticated app', 'Today, History, Quick Log, Meals, Insights, Profile, Premium, and hidden destinations.', 'src/app/routes.config.js + AppShell'],
            ['Admin surfaces', 'Admin dashboard and Wiki, both excluded from public SEO and hidden from non-admin users.', 'src/features/more/MoreOverlay.jsx + auth selectors'],
          ],
        },
      ],
    },
    {
      id: 'wiki-documentation-rule',
      title: 'Wiki documentation rule',
      body: [
        {
          type: 'note',
          title: 'Code-first rule',
          text: 'This wiki should document what is currently implemented, not what is merely planned. When the code changes, the related wiki section should be updated from the new source of truth rather than from memory.',
        },
        {
          type: 'paragraph',
          text: 'The current implementation is static frontend content under src/features/wiki/wikiContent/. It is searchable, deep-linkable, and admin-only, but it does not add backend storage, markdown parsing, or live docs sync.',
        },
      ],
    },
  ],
};
