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
          text: 'Expo Router is the sole forward application router. Public, auth/onboarding, and protected route groups live under src/app. Protected web routes still render inside AuthenticatedSessionRuntime.web.tsx and AuthenticatedWebShell.web.tsx, with ExpoProtectedNavigationProvider.web.tsx owning canonical browser navigation. Phase 2C adds a native-only protected Stack-over-Tabs shell: Today, History, Log, Insights and Meals are primary tabs inside the invisible (tabs) route group, while Profile, Premium, Notifications, Projection, Feedback, Install, Admin and Wiki remain secondary protected stack destinations. Canonical URLs do not change. The protected feature bodies now use the approved authenticated-mobile semantic UI/composition system; device/runtime/accessibility evidence remains separate from source completion. The old React/Vite/Capacitor runtime exists only in the separate frozen rollback repository.',
        },
        {
          type: 'table',
          columns: ['File', 'Primary responsibility'],
          rows: [
            ['src/app/**', 'Expo Router route tree for the universal migration. Public/auth/onboarding paths keep their canonical contracts; protected native primary routes now live under the invisible (protected)/(tabs) group without changing URLs, while secondary protected destinations remain stack siblings. Web counterparts remain under the same route tree through .web files.'],
            ['src/navigation/protected/NativeProtectedTabs.tsx', 'Phase 2C native primary-tab owner for Today, History, Log, Insights and Meals. It preserves visited tab state and delegates route state to Expo Router rather than Zustand activeTab state.'],
            ['src/navigation/protected/NativeProtectedStack.tsx', 'Phase 2C native protected stack owner for secondary destinations, native back gestures, safe-area framing and themed status-bar content.'],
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
            ['/login', 'auth', 'Noindex sign-in surface. Web keeps Firebase-JS provider behavior; Phase 2B native auth uses RNFirebase/provider adapters, Phase 2C preserves validated protected returnTo intent through login/onboarding, and Phase 2D routes native email entry through the shared keyboard-aware form/input-intent primitives.'],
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
          text: 'Primary navigation is intentionally small and should not become a drawer for every route. On web, the existing authenticated shell owns the bottom navigation/More experience. On native, Phase 2C exposes only Today, History, Log, Insights and Meals as primary tabs; secondary destinations live in the surrounding protected stack. Admin-only rows and direct destinations must remain claim-gated and must not leak to regular users.',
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
