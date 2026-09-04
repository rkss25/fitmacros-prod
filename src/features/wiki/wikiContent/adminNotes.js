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
            ['Master-plan Phase 1B foundation candidate', 'No production deploy, Firebase deploy, or Capacitor sync is required. Items 1–3 and 5–9 are repository-implemented; item 4 must verify/push the immutable baseline tag and migration branch before the guarded migration:phase1b:native:transfer removes tracked legacy ios/android. Run the real Phase 1B source/variant/CNG/type/dependency gates from a complete workspace before acceptance.'],
            ['Historical Phase 1B.1 Expo foundation checkpoint', 'Traceability only: this earlier internal checkpoint introduced the first Expo foundation and must not be confused with the controlling nine-item master-plan Phase 1B.'],
            ['Historical Phase 1B.4 platform service adapters', 'No production deploy, Firebase deploy, or Capacitor sync is required for the adapter-only checkpoint. Run the adapter/source guards and dependency-backed Expo checks when available; deferred native providers stay uninstalled until their authorized integration phase.'],
            ['Historical Phase 1B.5 Brain/domain/runtime compatibility', 'No production deploy, Firebase deploy, or Capacitor sync is required for this compatibility-only checkpoint. The canonical Brain/domain remains authoritative, the universal runtime delegates rather than rewrites formulas, and the corrected dependency-backed gate passed the focused 45-test Brain/runtime suite plus the full 1347-test suite.'],
            ['Historical Phase 1B.6 foundation integration gate', 'No production deploy, Firebase deploy, or Capacitor sync is required. Run the composed foundation gate from a complete workspace; public binary assets are validated before Expo export, and clean Expo native projects may be generated only through the isolated temporary prebuild validator so committed Capacitor ios/android remain untouched.'],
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
