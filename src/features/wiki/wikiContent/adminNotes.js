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
            ['Master-plan Phase 1H authentication/session candidate', 'Historical checkpoint: preserves Firebase web users/UIDs and the shared session-routing contract. Native provider activation was intentionally deferred at this stage and was later implemented in Phase 2B.'],
            ['Master-plan Phase 2A native identity/build/signing', 'Repository-side identity, development/preview/production variants, runtime-version/channel policy and EAS signing ownership are implemented. Formal local/EAS iOS/Android build-and-launch evidence remains open.'],
            ['Master-plan Phase 2B native authentication/links', 'Source implementation is accepted for sequencing: RNFirebase auth/profile bootstrap, native Google/Apple provider adapters, email magic-link completion, and Universal/App Link configuration are present. Real signing/provider console values, deployed associations, Function deployment and real-device lifecycle QA remain open.'],
            ['Master-plan Phase 2C native shell/navigation', 'Source implementation completed 2026-09-12 under the user-approved code-audit-first approach. Expo Router owns a native Stack-over-Tabs hierarchy, tab state retention, native back/safe-area/status-bar boundaries and protected returnTo routing. Dependency-backed/native runtime/device evidence remains deferred.'],
            ['Master-plan Phase 2D native keyboard/forms/composers', 'Source implementation completed 2026-09-12 and explicitly accepted by the user for sequencing for now. Native interaction providers, Input keyboard/autofill intents, Keyboard Controller-aware form/composer scrolling, handle-only Gesture Handler + Reanimated sheet dismissal and Expo UI date/time controls are present; the native login form exercises the shared form seam. Dependency/lock reconciliation, strict TypeScript, CNG/native builds and device keyboard/gesture/accessibility QA remain deferred.'],
            ['Master-plan Phase 2E native lists/scrolling/performance', 'Source implementation completed 2026-09-12 under the code-audit-first approach. Protected native surfaces use one FlatList screen owner; log workloads have a FlatList owner; grouped History has one SectionList with native sticky headers; bounded workload profiles are centralized; FlashList is intentionally absent pending measured device benefit. High-volume iPhone/Android frame-time, memory, scroll-state and accessibility QA remain deferred.'],
            ['Phase 2A–2E native feature-integration corrective pass', 'Implemented and accepted for migration sequencing on 2026-09-12 after audit proved the Phase 2C–2E infrastructure was under-integrated with real native feature routes. Core native Onboarding/Profile/Today/History/Quick Log/Meals/Insights/Projection consume shared fitmacros stores/domain/Brain plus native RNFirebase/server adapters, actual composers and actual FlatList/SectionList owners. Authenticated native Function transport explicitly supports originless native HTTPS while preserving Firebase auth/browser-origin protection. Firebase backend deployment and native/device validation remain pending.'],
            ['Master-plan Phase 2F native animation/touch/haptics', 'Source implementation completed 2026-09-13 after explicit authorization. Shared native Pressable/Button feedback uses Reanimated transform/opacity, Expo Haptics provides deliberate selection and successful-outcome feedback behind the platform adapter, real native composer motion is interruption/cancellation-safe, and Reanimated follows the system reduced-motion preference. Dependency/lock reconciliation, strict TypeScript, native binaries and real-device motion/haptic/accessibility/performance QA remain deferred; Phase 2G was later resumed by explicit user instruction.'],
            ['Master-plan Phase 2G native charts', 'Source implementation completed 2026-09-13 after the user returned to the phase that had been intentionally skipped while Phase 2H/2I were implemented. React Native SVG now renders Today progress, all six current Insights chart meanings and Projection paths behind a shared web/native presentation contract; Recharts remains web-only. Tap/pan scrubbing, UI-thread crosshair motion, reduced-motion behavior and screen-reader adjustable actions are implemented; dependency/native/device performance/accessibility proof remains deferred.'],
            ['Master-plan Phase 2H native camera/barcode/assisted entry', 'Source implementation completed 2026-09-13 after the user explicitly chose Phase 2H next; Phase 2G was pending at that checkpoint and was later resumed. Expo Camera owns native barcode and meal-photo capture, Quick Log/Meals consume the real native scanner flows, shared scanner/result and backend provider/quota/storage contracts remain authoritative, and browser camera/ZXing stays web-only. Dependency/lock reconciliation, fresh native binaries, real-device camera QA and the required scanner/image Firebase Functions deployment remain pending.'],
            ['Master-plan Phase 2I native billing / RevenueCat', 'Source implementation completed 2026-09-13 after the user explicitly proceeded from the verified Phase 2H delivery to Phase 2I; Phase 2G was pending at that checkpoint and was later resumed. Native purchase/restore uses react-native-purchases with Firebase UID customer identity, exact default/premium monthly+annual catalog validation and production Test Store fail-closed behavior. Durable Premium access remains the shared Firestore entitlement normalized by the RevenueCat webhook; dependency/native/store/dashboard/webhook runtime evidence remains pending.'],
            ['Master-plan Phase 2J native analytics/crashes/notifications/consent', 'Source implementation completed 2026-09-13. Shared fitmacros analytics events feed RNFirebase Analytics under existing consent; Crashlytics owns native diagnostics; native Profile exposes analytics/marketing consent; Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token cleanup. Firebase Functions deployment plus dependency/native/device/store disclosure evidence remain pending.'],
            ['Master-plan Phase 2K native AdMob', 'Source implementation completed 2026-09-13. Native AdMob uses the unified placement/Premium/consent policy, Google UMP before provider initialization, contextual iOS ATT, live-config fail-closed behavior and Google test IDs otherwise. Today/History/Insights/Quick Log/Meals consume native placements; Web/PWA remains AdSense-owned. Dependency/native/device/policy/store privacy evidence remains pending.'],
            ['Master-plan Phase 2L offline/background/future health integration', 'Increment 1 source policy implemented 2026-09-14 under the Workflow 1 sequencing override. Native Firestore/offline ownership stays RNFirebase-native rather than PWA service-worker based; server-owned Function operations are explicitly network-required with no invented durable queue/background worker; no speculative HealthKit/Health Connect/widget/Live Activity/watch dependency was added; the stale native consent service now reflects the active Phase 2J shared runtime while persistence remains in the existing native consent hook. Device network-loss/recovery remains deferred to Workflow 2, and Phase 2M remains open.'],
            ['Phase 2L completion Increment 2 native parity', 'Implemented 2026-09-14. Native Profile now supports avatar/photo selection through Expo image picker/manipulator while preserving the existing profile document contract; native usage quota and account lifecycle use authenticated server-owned Functions; deletion restore blocks normal native bootstrap; and More/settings is discoverable without creating /more. Brain memory, session warmup and Admin repositories remain intentionally unactivated after consumer audit. New image-picker CNG/native runtime proof and affected Functions deployment remain deferred; Phase 2M is still open.'],
            ['Phase 2M source preparation', 'Increment 3 completed 2026-09-14. The accumulated Phase 2 source state now has a dedicated Phase 2M source-preparation guard; normal native public/not-found routes no longer expose migration copy; production RevenueCat Test Store fallback and partially configured live AdMob remain fail-closed by source policy. This is source preparation only: Phase 2M native/device/accessibility/provider/store/internal-testing/deployment evidence remains open for Workflow 2.'],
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
