export const screensArticle = {
  id: 'screens',
  title: 'Screens',
  category: 'Screens',
  summary: 'Route-backed screen inventory and navigation ownership for the public site, authenticated app, hidden destinations, and admin-only surfaces.',
  keywords: ['routes', 'today', 'history', 'quick log', 'meals', 'public site', 'admin', 'navigation'],
  sections: [
    {
      id: 'route-ownership',
      title: 'Route Ownership',
      body: [
        {
          type: 'paragraph',
          text: 'fitmacros uses route manifests for different jobs. routes.config maps authenticated app tabs to paths. routeManifest defines public SEO behavior and protected/noindex route behavior. AppShell decides which authenticated screen component is rendered for the active app tab.',
        },
        {
          type: 'table',
          columns: ['File', 'Primary responsibility'],
          rows: [
            ['src/app/routes.config.js', 'Maps app tab keys to browser paths and resolves app tabs from paths.'],
            ['src/app/seo/routeManifest.js', 'Declares public routes, utility routes, protected routes, indexability, sitemap inclusion, and route metadata.'],
            ['src/components/layout/AppShell.jsx', 'Lazy-loads authenticated screen components for app tab keys.'],
            ['src/app/navigation.js', 'Defines bottom navigation items for primary authenticated destinations.'],
          ],
        },
      ],
    },
    {
      id: 'authenticated-route-inventory',
      title: 'Authenticated Route Inventory',
      body: [
        {
          type: 'table',
          columns: ['Route', 'App tab key', 'Purpose'],
          rows: [
            ['/today', 'dashboard', 'Daily dashboard and primary tracking surface.'],
            ['/history', 'history', 'Past days, review, and adjustments.'],
            ['/quick-log', 'quickLog', 'Fast food-entry workflows and reusable logging shortcuts.'],
            ['/insights', 'insights', 'Trend, analysis, and guidance outputs.'],
            ['/meals', 'templates', 'Saved meal templates and template-related tools.'],
            ['/profile', 'profile', 'Profile, target, account, and settings surface.'],
            ['/premium', 'premium', 'Premium plan, checkout, native restore, and billing copy surface.'],
            ['/notifications', 'notifications', 'Notification surface.'],
            ['/projection-simulator', 'projectionSimulator', 'Hidden premium planning destination.'],
            ['/admin', 'admin', 'Hidden admin dashboard destination.'],
            ['/wiki', 'wiki', 'Hidden admin-only internal documentation destination.'],
          ],
        },
      ],
    },
    {
      id: 'navigation-boundaries',
      title: 'Navigation Boundaries',
      body: [
        {
          type: 'paragraph',
          text: 'Bottom navigation is intentionally small and should not become a drawer for every route. Hidden destinations belong in the More overlay or a relevant feature workflow. Admin-only rows must remain claim-gated and must not leak to regular users.',
        },
        {
          type: 'list',
          items: [
            'Do not add Wiki to bottom navigation.',
            'Do not make Wiki public or indexable.',
            'Do not route non-admin direct visits into the documentation content.',
            'Do not create /wiki/... child routes until the single-screen internal content model is intentionally replaced.',
          ],
        },
      ],
    },
    {
      id: 'public-route-model',
      title: 'Public Route Model',
      body: [
        {
          type: 'paragraph',
          text: 'The public route manifest separates canonical public pages from utility/noindex pages. Canonical pages are prerendered and delivered through explicit Vercel static rewrites before the SPA fallback. The homepage is generated as home.html and / rewrites to that file, while index.html remains the clean React SPA shell used by protected/fallback routes such as /today. This separation prevents public homepage fallback content from flashing or persisting on authenticated routes. Protected app routes are excluded from public route maps and retain noindex/authenticated behavior.',
        },
        {
          type: 'table',
          columns: ['Route group', 'Examples', 'Indexing behavior'],
          rows: [
            ['Canonical public', '/, product/legal pages, /methodology, /articles, and sixteen /articles/<slug> details', 'Prerendered, delivered as route-specific static HTML; / uses home.html while other canonical routes use their own .html file. All 29 canonical URLs remain in the sitemap.'],
            ['Public utility', '/login, /faq, /troubleshooting, /status, /delete-account', 'Publicly reachable but intentionally noindex.'],
            ['Protected app', '/today, /history, /quick-log, /insights, /meals, /profile, /premium, /admin, /wiki', 'Authenticated/protected and excluded from public SEO surfaces.'],
          ],
        },
      ],
    },
  ],
};
