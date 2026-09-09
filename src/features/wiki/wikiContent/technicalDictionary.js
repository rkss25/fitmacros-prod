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
          ['Release planner', 'scripts/plan-release.mjs classifies changed files and reports Vercel web deployment, Firebase/Firestore deployment, Expo native validation or binary-build requirements, EAS Update candidacy, dependency installation, and no-deploy documentation/test-only work. It never deploys or publishes automatically.'],
          ['Universal migration foundation', 'Master-plan Phase 1B is accepted: Expo SDK 57 + TypeScript + Router, src/app/Metro/static web output, expo-dev-client/CNG, app/EAS config, coexisting app variants, exact Node/npm/lockfile compatibility, Expo validation scripts, and platform dependency boundaries. Native ownership transferred to CNG under the explicit checksum-pinned full-backup recovery exception; root ios/android remain generated/ignored.'],
          ['Platform service adapter', 'A typed .web/.native boundary under src/platform (or src/data for Firebase repositories) that isolates provider-specific SDK/runtime behavior. Web may delegate to verified legacy owners during migration; pending native providers must not silently reuse Capacitor or browser implementations.'],
          ['Universal design token', 'A typed Phase 1E role under src/design that mirrors approved legacy CSS color/type/spacing/radius/control/shadow/motion/breakpoint semantics for universal React Native consumers. It is a migration representation, not permission to redesign current production UI.'],
          ['Universal UI primitive', 'A Phase 1E presentation-only component under src/components/primitives using React Native primitives/StyleSheet by default and platform files where semantics differ. Business rules, Firebase/data ownership and feature state do not belong here.'],
          ['Universal route contract', 'Phase 1F centralizes canonical path, route-role and indexability intent under src/navigation/routes. Expo route groups stay implementation-only and never appear in URLs; /more remains intentionally absent because it is not a verified canonical route.'],
          ['Deep-link route intent', 'Phase 1F maps canonical fitmacros paths to provider-neutral route intent without importing expo-linking, browser globals or native link providers. iOS universal-link and Android App-Link mechanics remain a Phase 2 concern.'],
          ['Universal auth session', 'Phase 1H app-level state under src/runtime/auth that translates platform AuthService/auth-store state into guest/restoring/authenticated status, onboarding resolution, provider availability and post-auth route intent without importing provider SDKs into route/UI logic.'],
          ['Auth route boundary', 'src/navigation/auth/AuthRouteBoundary applies the shared Phase 1H session decision to auth, onboarding and protected Expo route groups. It preserves one text-free branded loading state and redirects guests/incomplete/onboarded users without duplicating provider logic.'],
          ['Protected feature web bridge', 'Phase 1I uses src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx as a transitional web-only parity boundary. Persistent onboarding/protected web layouts keep the current AuthenticatedShell/AppShell runtime mounted across sibling route changes; native routes never import this bridge.'],
          ['Native feature compile surface', 'Phase 1I native protected routes use React Native primitives and Expo Router without browser globals, legacy web runtime, Firebase JS, or Capacitor imports. This proves a source-level native boundary only; actual iOS/Android compile/launch and native feature parity remain separate evidence.'],
          ['Continuous native compile gate', 'Phase 1L keeps native architecture viability explicit and proportional: source ownership is checked by a small deterministic guard, while Expo Doctor, clean CNG, Xcode/Gradle development compilation, and representative /today route launch are run only at the milestone that requires that evidence. Source/prebuild success never substitutes for actual native compile/launch proof.'],
          ['Web integration runtime', 'Phase 1J uses src/platform/web-integrations/webIntegrationRuntime.web.ts as the explicit browser-provider composition owner for Paddle, AdSense, GA4, Cloudflare Turnstile and Sentry. Expo web and the still-live Vite bootstrap share this owner; universal/native code must not import these browser providers directly.'],
          ['Provider-neutral observability sink', 'Phase 1J lets shared observability transport publish to a configured platform capture callback without importing browser Sentry. The web adapter configures Sentry; native observability remains separately pending and browser-free.'],
          ['Composer content/shell split', 'Phase 1E separates reusable ComposerContent from web/native ComposerShell presentation. Legacy BottomComposer remains the production reference; the universal native shell must not copy DOM visualViewport/Capacitor keyboard hacks, and Phase 2 owns full native gesture/keyboard hardening.'],
          ['Universal Brain runtime', 'src/runtime/brain delegates to the canonical src/core/engine public runtime and supplies typed contracts for future universal feature consumers. It must not copy formulas or import stores, Firebase/providers, React UI, or platform SDKs; the existing 31 Brain scenarios remain the regression authority.'],
          ['Universal platform shell', 'src/navigation/shells establishes a shared shell contract with .web.tsx and .native.tsx implementations. The native shell owns safe-area framing; neither shell imports product features, Firebase, Brain, billing, ads, or analytics in Phase 1B.2.'],
          ['Expo web foundation', 'Phase 1B.3 configures static Expo web output, src/app/+html.tsx, route-scoped SEO through src/web/seo, article static parameters, and a web-only PWA bootstrap while leaving production Vite rendering and content untouched.'],
          ['Expo Vercel preview candidate', 'vercel.expo-preview.json is migration-only. It preserves the current security headers and Firebase auth helper while building Expo static output into dist with npm run web:build; active vercel.json remains the production Vite contract until the Phase 1M cutover.'],
          ['Expo/CNG safety boundary', 'Phase 1B native ownership transfer is accepted under the explicit full-backup recovery exception. Legacy committed Capacitor ios/android roots are no longer migration source; .gitignore/.easignore keep CNG-generated roots untracked while isolated prebuild validation proves regeneration. Capacitor runtime/dependencies are still retained until later Phase 1 cutover/retirement.'],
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
