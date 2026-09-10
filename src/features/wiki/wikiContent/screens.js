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
          text: 'Expo Router is now the sole forward application router. Public, auth/onboarding, and protected route groups live under src/app; protected web routes render directly inside AuthenticatedSessionRuntime.web.tsx and AuthenticatedWebShell.web.tsx, with ExpoProtectedNavigationProvider.web.tsx owning canonical navigation. Existing web feature bodies remain largely DOM/CSS during the remaining Phase 1 RN/RNW presentation migration. Web-only Paddle, AdSense, Turnstile, GA4 and Sentry stay behind explicit .web adapters. Native protected routes are still compile surfaces pending real RN feature parity and native build evidence. The old React/Vite/Capacitor runtime exists only in the separate frozen rollback repository.',
        },
        {
          type: 'table',
          columns: ['File', 'Primary responsibility'],
          rows: [
            ['src/app/**', 'Expo Router route tree for the universal migration. Phase 1G public routes render migrated static-web content, Phase 1H /login renders the universal auth surface, Phase 1I onboarding/protected routes enter one universal feature boundary, and Phase 1J restores web-provider integrations through explicit .web adapters/bootstrap ownership. Native uses browser-free compile surfaces pending build evidence.'],
            ['src/navigation/routes/routeContract.ts', 'Canonical route contract shared with Expo Router and route-aware application services.'],
            ['src/web/seo/routeManifest.js', 'Current public/utility/protected indexability, sitemap, and metadata contract for Expo web.'],
            ['src/features/protected/universal/AuthenticatedWebShell.web.tsx', 'Expo-owned authenticated web shell for top/bottom navigation, content frame, More overlay and direct route content.'],
            ['src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx', 'Canonical protected web navigation owner using Expo Router.'],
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
            ['/login', 'auth', 'Phase 1H noindex sign-in surface. Web reuses current Firebase provider behavior; native provider activation is deferred to Phase 2.'],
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
          text: 'The current Expo production route manifest separates canonical public pages from utility/noindex and protected routes. Expo static export emits meaningful public HTML at canonical paths, while protected routes remain noindex and hydrate through the authenticated Expo runtime. A non-sensitive local session presentation hint prevents a known authenticated browser from visibly presenting the public landing surface while Firebase restores the authoritative session. Public SEO/PWA ownership is now Expo-only; no Vite SPA fallback is part of the forward runtime.',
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
