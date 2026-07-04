export const screensArticle = {
  id: 'screens',
  title: 'Screens',
  category: 'Screens',
  summary: 'Route-backed screen inventory for the public site, authenticated app, and hidden admin surfaces.',
  keywords: ['routes', 'today', 'history', 'quick log', 'meals', 'public site', 'admin'],
  sections: [
    {
      id: 'authenticated-route-inventory',
      title: 'Authenticated route inventory',
      body: [
        {
          type: 'table',
          columns: ['Route', 'App tab key', 'Purpose'],
          rows: [
            ['/today', 'dashboard', 'Daily dashboard and primary tracking surface.'],
            ['/history', 'history', 'Past days, review, and adjustments.'],
            ['/quick-log', 'quickLog', 'Fast entry workflows and reusable logging shortcuts.'],
            ['/insights', 'insights', 'Trend, analysis, and guidance outputs.'],
            ['/meals', 'templates', 'Saved meal templates and related tools.'],
            ['/profile', 'profile', 'Profile, targets, and account-facing settings.'],
            ['/premium', 'premium', 'Premium plan explanation and billing actions.'],
            ['/notifications', 'notifications', 'Notification surface.'],
            ['/projection-simulator', 'projectionSimulator', 'Projection simulator hidden destination.'],
            ['/admin', 'admin', 'Admin-only hidden app destination.'],
            ['/wiki', 'wiki', 'Admin-only hidden documentation destination.'],
          ],
        },
      ],
    },
    {
      id: 'public-route-inventory',
      title: 'Public route inventory',
      body: [
        {
          type: 'paragraph',
          text: 'The public route manifest owns canonical public paths and utility routes. Canonical public pages are indexable, while resolver and support utility routes are intentionally noindex.',
        },
        {
          type: 'table',
          columns: ['Route group', 'Verified examples'],
          rows: [
            ['Canonical public', '/, /features, /pricing, /about, /contact, /support, /articles, /roadmap, /careers, /terms, /privacy, /cookies'],
            ['Public utility / noindex', '/login, /faq, /troubleshooting, /status, /delete-account'],
          ],
        },
      ],
    },
    {
      id: 'navigation-ownership',
      title: 'Navigation ownership',
      body: [
        {
          type: 'list',
          items: [
            'Bottom navigation shows only the main authenticated destinations and does not expose hidden routes such as Admin, Wiki, or the Simulator.',
            'The More overlay is responsible for exposing hidden destinations and support/legal/account rows.',
            'The route manifest is the source of truth for browser-title and SEO behavior, while routes.config owns app-tab path mapping.',
          ],
        },
      ],
    },
  ],
};
