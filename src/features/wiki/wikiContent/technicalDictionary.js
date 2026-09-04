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
          ['Universal migration foundation', 'Master-plan Phase 1B is the nine-item Expo foundation: Expo SDK 57 + TypeScript + Router, src/app/Metro/static web output, expo-dev-client/CNG, app/EAS config, coexisting app variants, exact Node/npm/lockfile compatibility, Expo validation scripts, and platform dependency boundaries. The current candidate implements items 1–3 and 5–9; item 4 waits for real Git recovery proof before native-project ownership transfers to CNG.'],
          ['Platform service adapter', 'A typed .web/.native boundary under src/platform (or src/data for Firebase repositories) that isolates provider-specific SDK/runtime behavior. Web may delegate to verified legacy owners during migration; pending native providers must not silently reuse Capacitor or browser implementations.'],
          ['Universal Brain runtime', 'src/runtime/brain delegates to the canonical src/core/engine public runtime and supplies typed contracts for future universal feature consumers. It must not copy formulas or import stores, Firebase/providers, React UI, or platform SDKs; the existing 31 Brain scenarios remain the regression authority.'],
          ['Universal platform shell', 'src/navigation/shells establishes a shared shell contract with .web.tsx and .native.tsx implementations. The native shell owns safe-area framing; neither shell imports product features, Firebase, Brain, billing, ads, or analytics in Phase 1B.2.'],
          ['Expo web foundation', 'Phase 1B.3 configures static Expo web output, src/app/+html.tsx, route-scoped SEO through src/web/seo, article static parameters, and a web-only PWA bootstrap while leaving production Vite rendering and content untouched.'],
          ['Expo Vercel preview candidate', 'vercel.expo-preview.json is migration-only. It preserves the current security headers and Firebase auth helper while using the Expo static build; active vercel.json remains the production Vite contract until explicit cutover.'],
          ['Expo/CNG safety boundary', 'The Phase 1B candidate still carries the legacy Capacitor ios/android roots because ZIP handoffs cannot verify the immutable Git recovery point. Never prebuild over them. After the baseline tag and migration branch are verified/pushed, use the repo-owned migration:phase1b:native:transfer guard to stage removal; .gitignore/.easignore keep CNG-generated roots untracked while isolated prebuild validation proves regeneration.'],
          ['Foundation integration gate', 'Historical internal Phase 1B.6 is retained as a deterministic cross-foundation regression gate. It does not define the controlling master-plan phase sequence; real Phase 1B acceptance additionally follows the nine-item ledger and Git/CNG ownership prerequisite.'],
          ['Firebase CLI runner', 'scripts/run-firebase-cli.sh enforces the approved standalone Firebase CLI version without reinstalling firebase-tools through npx.'],
          ['Node 22 activator', 'scripts/activate-node-22.sh enforces the exact .nvmrc runtime, currently Node 22.23.1. It prefers nvm; a Homebrew node@22 fallback is accepted only when it resolves to the same pinned patch.'],
          ['Firestore rules test runner', 'scripts/run-firestore-rule-tests.sh starts the Firestore emulator through the approved CLI while executing Vitest with the explicit Node 22 runtime, avoiding standalone-CLI embedded-runtime drift.'],
          ['Firestore-only deploy', 'scripts/deploy-firestore.sh installs root dependencies, requires the emulator suite to pass, and deploys only Firestore rules and indexes without touching Functions.'],
          ['Backend Firebase deploy', 'scripts/deploy-firebase-backend.sh requires Firestore and Functions tests to pass before deploying Functions plus Firestore rules and indexes.'],
          ['Full Firebase deploy', 'scripts/deploy-firebase-full.sh additionally deploys storage.rules.'],
          ['Backend verification', 'scripts/verify-firebase-backend.sh checks production-origin CORS preflight behavior for server-owned daily-log and template Functions after deployment.'],
          ['Coupled release', 'Firebase must deploy before a frontend that depends on new endpoints or rules.'],
          ['Runtime baseline', '.nvmrc and EAS Phase 1B profiles pin Node 22.23.1, deployment/tests activate that exact patch, npm remains 10.9.2 with the committed lockfile, and Functions retain their Node 22 runtime contract.'],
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
