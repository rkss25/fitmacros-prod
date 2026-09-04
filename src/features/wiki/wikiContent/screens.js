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
          text: 'During the universal migration, routing has two intentionally separate owners. The new Expo Router route tree under src/app owns future universal URL/shell structure only. The live React/Vite application remains under src/legacy-app, where routes.config maps authenticated app tabs to paths, routeManifest defines current SEO/noindex behavior, and AppShell still renders the production/reference authenticated screens.',
        },
        {
          type: 'table',
          columns: ['File', 'Primary responsibility'],
          rows: [
            ['src/app/**', 'Expo Router route tree for the universal migration. Phase 1B.4 still contains product placeholders; the routes participate in static-web/SEO/PWA foundation validation while platform service adapters remain unconsumed by product screens.'],
            ['src/legacy-app/routes.config.js', 'Current Vite app mapping from logical app-tab keys to browser paths.'],
            ['src/legacy-app/seo/routeManifest.js', 'Current production/reference public, utility, protected, indexability, sitemap, and metadata contract.'],
            ['src/components/layout/AppShell.jsx', 'Current Vite/Capacitor authenticated shell and lazy-loaded screen composition.'],
            ['src/legacy-app/navigation.js', 'Current bottom-navigation item definitions for the live/reference application.'],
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
          text: 'The current production public route manifest separates canonical public pages from utility/noindex pages. In the live Vite app, canonical pages are prerendered and delivered through explicit Vercel static rewrites before the SPA fallback. The homepage is generated as home.html and / rewrites to that file, while index.html remains the clean React SPA shell used by protected/fallback routes such as /today. This separation prevents public homepage fallback content from flashing or persisting on authenticated routes. Protected app routes are excluded from public route maps and retain noindex/authenticated behavior. Phase 1B.3 adds a separate Expo static-web candidate that reuses the verified route metadata contract and article registry, but it does not replace this production delivery model yet.',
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
