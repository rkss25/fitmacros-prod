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
      id: 'deployment-vocabulary',
      title: 'Deployment Vocabulary',
      body: [{
        type: 'table',
        columns: ['Term', 'Verified meaning'],
        rows: [
          ['Release planner', 'scripts/plan-release.mjs classifies changed files and tells whether Firestore-only, Firebase backend/full, Vercel frontend, native Capacitor sync, or dependency installation is required.'],
          ['Universal migration foundation', 'Phase 1B.6 integrates the Expo SDK 57 foundation, standard src/app Expo Router ownership, web/PWA/SEO foundation, typed provider boundaries under src/platform and src/data, and platform-neutral Brain/domain/state compatibility under src/runtime while live Vite orchestration remains under src/legacy-app. Product screens remain placeholders until the foundation gate is approved.'],
          ['Platform service adapter', 'A typed .web/.native boundary under src/platform (or src/data for Firebase repositories) that isolates provider-specific SDK/runtime behavior. Web may delegate to verified legacy owners during migration; pending native providers must not silently reuse Capacitor or browser implementations.'],
          ['Universal Brain runtime', 'src/runtime/brain delegates to the canonical src/core/engine public runtime and supplies typed contracts for future universal feature consumers. It must not copy formulas or import stores, Firebase/providers, React UI, or platform SDKs; the existing 31 Brain scenarios remain the regression authority.'],
          ['Universal platform shell', 'src/navigation/shells establishes a shared shell contract with .web.tsx and .native.tsx implementations. The native shell owns safe-area framing; neither shell imports product features, Firebase, Brain, billing, ads, or analytics in Phase 1B.2.'],
          ['Expo web foundation', 'Phase 1B.3 configures static Expo web output, src/app/+html.tsx, route-scoped SEO through src/web/seo, article static parameters, and a web-only PWA bootstrap while leaving production Vite rendering and content untouched.'],
          ['Expo Vercel preview candidate', 'vercel.expo-preview.json is migration-only. It preserves the current security headers and Firebase auth helper while using the Expo static build; active vercel.json remains the production Vite contract until explicit cutover.'],
          ['Expo/CNG safety boundary', 'Do not run Expo prebuild over the committed ios/ and android/ directories while they remain the Capacitor production/reference projects. .easignore excludes those folders from future EAS/CNG uploads so clean generated Expo projects can be validated without overwriting the legacy source/reference folders.'],
          ['Foundation integration gate', 'Phase 1B.6 composes the prior Expo/router/web/adapter/Brain checks, exact public-asset integrity, static web export, isolated clean CNG generation, legacy lint/tests, and the legacy Vite production build before any feature migration begins.'],
          ['Firebase CLI runner', 'scripts/run-firebase-cli.sh enforces the approved standalone Firebase CLI version without reinstalling firebase-tools through npx.'],
          ['Node 22 activator', 'scripts/activate-node-22.sh selects the exact Node 22 major through Cloud Shell nvm or the local Homebrew node@22 install before Firebase tests or deployment.'],
          ['Firestore rules test runner', 'scripts/run-firestore-rule-tests.sh starts the Firestore emulator through the approved CLI while executing Vitest with the explicit Node 22 runtime, avoiding standalone-CLI embedded-runtime drift.'],
          ['Firestore-only deploy', 'scripts/deploy-firestore.sh installs root dependencies, requires the emulator suite to pass, and deploys only Firestore rules and indexes without touching Functions.'],
          ['Backend Firebase deploy', 'scripts/deploy-firebase-backend.sh requires Firestore and Functions tests to pass before deploying Functions plus Firestore rules and indexes.'],
          ['Full Firebase deploy', 'scripts/deploy-firebase-full.sh additionally deploys storage.rules.'],
          ['Backend verification', 'scripts/verify-firebase-backend.sh checks production-origin CORS preflight behavior for server-owned daily-log and template Functions after deployment.'],
          ['Coupled release', 'Firebase must deploy before a frontend that depends on new endpoints or rules.'],
          ['Runtime baseline', '.nvmrc pins Node 22, deployment/tests activate that exact major, and Functions target Node 22 with firebase-functions 7.2.5 plus peer-compatible firebase-admin 13.10.0.'],
        ],
      }],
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
