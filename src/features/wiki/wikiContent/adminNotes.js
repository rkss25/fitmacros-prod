export const adminNotesArticle = {
  id: 'admin-notes',
  title: 'Admin Notes',
  category: 'Admin Notes',
  summary: 'Operational notes for admin-only access, validation, deployment boundaries, and future Wiki expansion.',
  keywords: ['admin', 'operations', 'validation', 'documentation', 'claims', 'deploy'],
  sections: [
    {
      id: 'admin-access-model',
      title: 'Admin Access Model',
      body: [
        {
          type: 'paragraph',
          text: 'Admin-only screens must rely on the existing server-issued custom-claim flow exposed through auth store selectors. Do not introduce localStorage role flags, hardcoded user IDs, client-only environment switches, or ad hoc Firestore role documents as a shortcut for admin access.',
        },
        {
          type: 'paragraph',
          text: 'The Wiki screen guards its own content in the same spirit as the Admin screen. The More overlay also hides the Wiki row for non-admin users, but direct URL access still needs the screen-level guard because UI hiding is not security.',
        },
      ],
    },
    {
      id: 'deployment-boundary',
      title: 'Deployment Boundary',
      body: [
        {
          type: 'table',
          columns: ['Change type', 'Deploy needed'],
          rows: [
            ['Wiki UI/content only', 'Vercel/frontend deploy only.'],
            ['Firebase Functions source or functions/.env allowlist', 'Firebase Functions deploy required. Native backend verification must cover production web, iOS capacitor://localhost, and Android https://localhost.'],
            ['Firestore rules/index changes', 'Rules/index deploy required.'],
            ['Native bundled web assets', 'Run cap sync and rebuild native projects when native testing is intended.'],
            ['Master-plan Phase 1B foundation', 'Accepted 2026-09-07. CNG owns generated native roots under the explicit full-backup recovery exception; root ios/android are absent/ignored migration outputs. Forward Vite/Capacitor application runtime ownership was later retired by explicit corrective instruction on 2026-09-10.'],
            ['Master-plan Phase 1C Brain/domain', 'Accepted after the Workflow 1 gate passed 56/56 files, 404/404 tests and TypeScript. Canonical Brain/domain formulas remain unchanged.'],
            ['Master-plan Phase 1D data/Firebase/environment', 'Accepted after migration:phase1d:validate passed source/adapter validation, 8/8 focused files, 30/30 tests and TypeScript. No Firebase deployment was required because schema/rules/indexes/Functions behavior did not change.'],
            ['Master-plan Phase 1E design system/UI primitives', 'User-accepted for sequencing on 2026-09-07; the formal npm run migration:phase1e:validate result is still deferred and must be recorded later. No Firebase/native rebuild or production cutover was required.'],
            ['Master-plan Phase 1F Expo Router/web route architecture candidate', 'Defines the universal path/indexing/deep-link-intent contract, preserves Expo route groups, noindex behavior, article static params, global web-head ownership and web/native shell separation without migrating feature screens. Run npm run migration:phase1f:validate for the formal gate; it runs the deferred Phase 1E validation first. No Firebase deploy, native rebuild, EAS action or production Vercel cutover is required.'],
            ['Master-plan Phase 1G public web/SEO/PWA', 'User-accepted for sequencing on 2026-09-07; npm run migration:phase1g:validate remains deferred and must still be recorded. Expo public pages/articles and PWA/SEO preview contracts are migrated without production cutover.'],
            ['Master-plan Phase 1H authentication/session candidate', 'Preserves current Firebase web users/UIDs and Google/Facebook/email-link mechanics through AuthService.web, adds shared web/native session routing and migrates Expo /login. Native providers remain fail-closed and Phase 2-owned. Run npm run migration:phase1h:validate for the formal chain. No Firebase deploy, native generation/EAS action or production cutover is required.'],
            ['Historical Phase 1B.1 Expo foundation checkpoint', 'Traceability only: this earlier internal checkpoint introduced the first Expo foundation and must not be confused with the controlling nine-item master-plan Phase 1B.'],
            ['Historical Phase 1B.4 platform service adapters', 'No production deploy, Firebase deploy, or Capacitor sync is required for the adapter-only checkpoint. Run the adapter/source guards and dependency-backed Expo checks when available; deferred native providers stay uninstalled until their authorized integration phase.'],
            ['Historical Phase 1B.5 Brain/domain/runtime compatibility', 'No production deploy, Firebase deploy, or Capacitor sync is required for this compatibility-only checkpoint. The canonical Brain/domain remains authoritative, the universal runtime delegates rather than rewrites formulas, and the corrected dependency-backed gate passed the focused 45-test Brain/runtime suite plus the full 1347-test suite.'],
            ['Historical Phase 1B.6 foundation integration gate', 'Traceability-only regression gate. Public binary assets are validated before Expo export, and clean Expo native projects may be generated only through the isolated temporary prebuild validator; generated root ios/android remain ignored CNG outputs rather than repository source.'],
          ],
        },
      ],
    },
    {
      id: 'stackblitz-lockfile-hygiene',
      title: 'StackBlitz Lockfile Hygiene',
      body: [
        {
          type: 'paragraph',
          text: 'The authoritative npm version pin lives in package.json. Keep package-lock.json in npm-generated form and do not manually duplicate packageManager inside the lockfile root package entry. StackBlitz may run dependency installation when a WebContainer starts; a normal startup must not dirty package-lock.json solely because npm removes unsupported duplicate metadata.',
        },
      ],
    },
    {
      id: 'future-screenshot-policy',
      title: 'Future Screenshot Policy',
      body: [
        {
          type: 'paragraph',
          text: 'Screenshots can make the Wiki much clearer, but they should be added deliberately. A screenshot should teach a feature, layout, or state. It should not expose personal user data, Firebase console secrets, payment dashboard identifiers, private account email addresses, or unreleased credentials.',
        },
      ],
    },
  ],
};
