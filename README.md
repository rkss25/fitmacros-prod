# fitmacros

Authenticated redesign source handoff (2026-09-24): see [implementation and continuation notes](docs/authenticated-redesign/HANDOFF.md) and [verification / remaining gates](docs/authenticated-redesign/VALIDATION.md). The shared experience uses Today, Food, Progress and You on web/PWA/iOS/Android.


> **Current native migration checkpoint (2026-09-13):** Phase 2A through Phase 2K remain source-implemented and the migration is in its post-Phase-2K validation campaign. Root dependency/lock, strict TypeScript, focused Phase 2 tests, Expo web/PWA, isolated CNG and Stage 5 backend tests are green/understood. Stage 6 now proves **real development application compile PASS on both iOS and Android** from the disposable no-space validation workflow; Android `Medium_Phone` also boots as `emulator-5554`. APK install/route smoke and iOS simulator launch remain pending, followed by EAS/real-device/provider/store/privacy and explicitly authorized deployment evidence. **Do not begin Phase 2L yet.**


## Current universal migration checkpoint — 2026-09-13

The **forward repository is now Expo-owned**. Expo Router is the sole application router; `npm run dev` starts Expo web, `npm run build` creates the Expo static web export, `npm run preview` serves that export, and `vercel.json` deploys Expo/React Native Web from `dist`. The forward tree no longer contains the Vite application bootstrap, `src/legacy-app`, Capacitor configuration/runtime dependencies, or the transitional `AuthenticatedShell`/`AppShell` protected runtime.

Rollback is preserved separately in the frozen `fitmacros-phase1-legacy-rollback-2026-09-09.zip` artifact, which the user successfully built in StackBlitz. See `docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md`. Do not restore legacy runtime ownership to this forward repository.

**Phase 2A–2K source implementation is now the latest audited checkpoint.** The native product includes real RN feature screens plus native navigation, forms/composers, virtualized lists, motion/haptics, SVG charts, Expo Camera assisted entry, RevenueCat billing, Firebase Analytics/Crashlytics, Expo Notifications/native consent, and AdMob under the shared Premium/consent policy. Native compilation is now proven on both platforms, but install/launch, EAS, signing/provider/store/device/performance/accessibility/privacy and authorized deployment evidence remain open. See `docs/migration/react-native/POST-PHASE2K-STAGE6-VALIDATION-AUDIT-2026-09-13.md`; do not continue to Phase 2L before the remaining validation campaign is executed.

## Source of truth

For every new development session, the uploaded repository is the implementation source of truth. Documentation is guidance only and must be verified against actual code before any change.

Use this order:

1. current uploaded repo
2. approved changes from the current conversation
3. `docs/README.md` for the active documentation map
4. task-specific docs supplied by the user

## Active documentation

Start here:

```text
docs/README.md
```

Core docs kept intentionally:

```text
CHANGELOG.md
DELETIONS.md
docs/dev-rule/development-workflows.md
docs/dev-rule/development-session-rules.md
docs/ads/adsense-phased-implementation.md
docs/updates/adsense-site-review-status.md
docs/updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md
docs/updates/mobile/pwa-installability-and-offline-shell.md
docs/updates/mobile/capacitor-native-baseline.md
docs/updates/mobile/auth-provider-foundation-hardening.md
docs/updates/mobile/native-phase-5-billing-separation.md
docs/updates/mobile/mobile-spacing-refinement.md
docs/updates/firebase/firebase-operation-inventory.md
docs/updates/repo-baseline-cleanup.md
docs/updates/firebase/google-auth-redirect-domain.md
docs/updates/firebase/fitmacros-app-domain-migration.md
docs/updates/brain/status.md
docs/updates/redesign/status.md
```

Durable UI/redesign standards are merged into `docs/dev-rule/development-session-rules.md` so future sessions have one authoritative development-rule document.

Historical one-off audit and phase documents were removed during the 2026-06-28 documentation cleanup to reduce confusion. The repo baseline is now guarded by `npm run baseline:validate`.

## Universal migration commands

Use the dedicated phase ledgers for implementation history and the 2026-09-13 full implementation audit for the current cross-phase view. Phase 2A–2K source work is present; deferred Phase 1/2A/2B native evidence and Phase 2C–2K dependency/runtime/provider/store/device/privacy validation remain explicit rather than silently erased. Validation now takes priority over further development because the accumulated native dependency and external-integration surface is substantial.

```bash
npm run migration:phase1a:validate
npm run migration:phase1c:source:validate
npm run migration:phase1c:test
npm run migration:phase1c:validate
npm run migration:phase1d:source:validate
npm run migration:phase1d:test
npm run migration:phase1d:validate
npm run migration:phase1e:source:validate
npm run migration:phase1e:test
npm run migration:phase1e:validate
npm run migration:phase1f:source:validate
npm run migration:phase1f:test
npm run migration:phase1f:validate
npm run migration:phase1g:source:validate
npm run migration:phase1g:test
npm run migration:phase1g:validate
npm run migration:phase1h:source:validate
npm run migration:phase1h:test
npm run migration:phase1h:validate
npm run migration:phase1i:source:validate
npm run migration:phase1i:test
npm run migration:phase1i:validate
npm run migration:phase1j:source:validate
npm run migration:phase1j:test
npm run migration:phase1j:validate
npm run migration:phase1k:source:validate
npm run migration:phase1k:test
npm run migration:phase1k:validate
npm run migration:phase1k:build:validate
npm run migration:phase1l:source:validate
npm run migration:phase1l:validate
npm run migration:phase1m:source:validate
npm run migration:phase1m:test
npm run migration:phase1m:validate
npm run migration:phase1m:rehearse
npm run migration:phase1m:preview:smoke -- https://<preview-host>
npm run migration:phase1m:cutover:gate
npm run migration:phase1b:source:validate
npm run migration:phase1b:validate
npm run migration:phase1b:git:find-baseline
npm run migration:phase1b:git:verify
npm run migration:phase1b:native:transfer
npm run expo:variants:validate
npm run expo:integration:source:validate
npm run expo:foundation:validate
npm run expo:routing:validate
npm run expo:web:source:validate
npm run expo:adapters:validate
npm run expo:brain:validate
npm run expo:brain:test
npm run expo:typecheck
npm run expo:config
npm run expo:deps:check
npm run expo:doctor
npm run expo:assets:validate
npm run expo:native:prebuild:validate
npm run expo:integration:gate
npm run migration:phase2a:source:validate
npm run migration:phase2a:validate
npm run migration:phase2b:source:validate
npm run migration:phase2b:test
npm run migration:phase2b:validate
npm run migration:phase2c:source:validate
npm run migration:phase2c:test
npm run migration:phase2c:validate
npm run migration:phase2d:source:validate
npm run migration:phase2d:test
npm run migration:phase2d:validate
npm run migration:phase2e:source:validate
npm run migration:phase2e:test
npm run migration:phase2e:validate
npm run migration:phase2a2e:source:validate
npm run migration:phase2a2e:test
npm run migration:phase2a2e:validate
npm run migration:phase2f:source:validate
npm run migration:phase2f:test
npm run migration:phase2f:validate
npm run migration:phase2a2f:source:validate
npm run migration:phase2a2f:validate
npm run migration:phase2h:source:validate
npm run migration:phase2h:test
npm run migration:phase2h:validate
npm run migration:phase2a2h:source:validate
npm run migration:phase2a2h:validate
npm run migration:phase2i:source:validate
npm run migration:phase2i:test
npm run migration:phase2i:validate
npm run migration:phase2a2i:source:validate
npm run migration:phase2a2i:validate
npm run native:links:generate
npm run native:prebuild:development
npm run native:prebuild:preview
npm run native:prebuild:production
npm run native:compile:ios
npm run native:compile:android
npm run expo:start
npm run expo:web
```

Root `ios/` and `android/` are CNG-generated/ignored outputs rather than repository source. Phase 2A adds explicit development/preview/production variant prebuild checks plus isolated iOS/Android development compile helpers. Actual Apple/Google signing state and EAS cloud-build evidence remain external account/device evidence and must not be inferred from source validation.

## Common commands

```bash
npm ci
npm run dev
npm run validate
npm run web:build
npm run web:preview
npm run native:doctor
npm run native:prebuild:clean
npm run native:compile:ios
npm run native:compile:android
npm run native:smoke:ios -- /today
npm run native:smoke:android -- /today
npm run repo:zip-local
npm run release:plan -- --git
npm run release:validate
```

`npm run repo:zip-local` packages the current repo as an Expo/CNG source-of-truth ZIP. It excludes `node_modules`, `functions/node_modules`, `dist`, `.expo`, generated root `ios/` and `android/`, coverage and caches; it intentionally preserves repo-owned `.env`, `.env.*`, `functions/.env`, `functions/.env.*`, Expo config/docs and `.git` when present.

The canonical development workflow definitions are in `docs/dev-rule/development-workflows.md`. Workflow 1 (Online Repo) is the normal/default workflow: the AI returns the complete full-repo ZIP, the user replaces/reviews it in StackBlitz, and StackBlitz commit/push updates GitHub directly. Do not add synchronization steps when StackBlitz and GitHub are already in sync. `stackblitz:sync-status` is read-only apart from refreshing `origin`; `stackblitz:hard-sync` is intentionally destructive and makes local StackBlitz `main` match `origin/main`.

Focused checks:

```bash
npm run seo:validate
npm run pwa:runtime
npm run pwa:screen-access
npm run install:validate
npm run overlay:validate
npm run mobile:validate
npm run capacitor:validate
npm run native:phase4:validate
npm run native:phase5a:validate
npm run native:phase5b:validate
npm run native:phase5:validate
npm run readiness:firebase-entrypoints
npm run baseline:validate
```


## Admin-only wiki

The authenticated app includes an internal `Wiki` route at `/wiki`. It is a protected, hidden app destination for admin accounts only, is reachable from the More overlay only when the current user has the server-issued admin claim, and is intentionally excluded from public SEO and sitemap surfaces.

The current implementation is static and local to the frontend: content lives under `src/features/wiki/wikiContent/`, renders through `src/features/wiki/FitmacrosWikiScreen.jsx`, and renders the subtle-dark navigation panel and main-background reading panel through the shared Card primitive so radius/edge styling stays aligned with the rest of the app. The card shells remain visually fixed while their inner content areas scroll, so the top rounded edges remain visible. The shared ScrollDownIndicator expand/collapse control is attached to the navigation card's right edge, remains above both panels, and remains usable after the reading panel has already been scrolled. Navigation auto-collapse is tied to intentional vertical scrolling inside the Wiki content panel, not layout-scroll noise from opening the panel. Expandable/collapsible navigation groups live inside the nav panel, and selecting a navigation target collapses the panel. Wiki content is ordered around product purpose, nutrition science, calculation logic, and engine/brain behavior before deeper technical system documentation. Tables are contained inside the shared DocumentationTable horizontal scroll wrapper. The CSS/UI documentation records concrete token names, color swatches, literal color values, typography role mappings, shared component variants, table rules, and semantic usage boundaries so future work is not based on guesses. It does not add Firebase Functions, Firestore writes, backend storage, markdown dependencies, Paddle, RevenueCat, ads, onboarding, simulator, or food-logging changes.

Future implementation work that changes product behavior, calculation logic, shared UI/CSS architecture, Firebase data paths, billing/runtime policy, routing, deployment rules, or admin operations should update the matching wiki content module in the same delivery once this wiki structure is accepted. Wiki updates should avoid summary-only notes: include code owners, exact token/variant names, values where the repo defines them, and the reason the rule exists.


## AdSense display-ad rollout status

Google AdSense site ownership is verified for `fitmacros.app`, review has been requested, Google CMP was selected for European regulations messaging, and `/ads.txt` is live. The code is still intentionally configured for review-safe deployment: live AdSense requests must stay disabled until AdSense marks the site **Ready**. The publisher id is now environment-owned, so live requests require an explicit `VITE_ADSENSE_PUBLISHER_ID` instead of a source-code fallback.

Current Vercel Production env vars should be:

```env
VITE_ADSENSE_LIVE_ENABLED=false
VITE_ADSENSE_PUBLISHER_ID=ca-pub-1133564146278621
```

For the Expo web cutover, existing **client-safe** Vercel `VITE_*` values do not need to be duplicated immediately: `scripts/build-expo-web.mjs` applies the explicit allowlist in `src/runtime/config/clientEnvironment.ts` and fills only missing `EXPO_PUBLIC_*` aliases in the build process. Explicit `EXPO_PUBLIC_*` values take precedence. Server-only/Functions keys are never bridged. For native/EAS releases, configure the `EXPO_PUBLIC_*` names directly rather than relying on Vercel's compatibility bridge.

Do not add placeholder slot IDs. After AdSense marks the site **Ready**, create real manual Display ad units and add only the real numeric slot IDs for the placements being enabled. Keep Auto Ads off and use the manual `AdSlot` system only. The durable checklist lives in `docs/ads/adsense-phased-implementation.md`; the current external setup status lives in `docs/updates/adsense-site-review-status.md`.

## Deployment notes

Before answering whether a change needs Vercel, Firebase, native build/validation, EAS Update consideration, dependency install or no runtime deploy, use the repo-owned release planner when changed files are known:

```bash
npm run release:plan -- --git
```

Expo web release output is built with `npm run web:build` and served locally with `npm run web:preview`. `vercel.json` is now the approved Expo production configuration and publishes `dist/`; `vercel.expo-preview.json` remains the matching reviewed candidate, while `vercel.legacy.json` preserves the exact pre-cutover Vite rollback configuration. `scripts/build-expo-web.mjs` also bridges existing client-safe Vercel `VITE_*` values to their `EXPO_PUBLIC_*` aliases at build time, so the production cutover does not require duplicating every client-safe variable before the retry. Server-only values are never promoted by that bridge.

Firebase-affecting changes must use the repo-owned scripts; do not reconstruct deploy commands manually. Install or update the repo-validated standalone Firebase CLI first:

```bash
bash scripts/setup-firebase-cli.sh
```

The repo pins Node `22.23.1` in `.nvmrc`, and deployment scripts activate that exact patch through `scripts/activate-node-22.sh`. Run Firestore rules tests with `npm run test:rules`; the repo-owned runner pins Vitest to that runtime so the standalone Firebase CLI cannot introduce Node-version drift.

Firestore rules/indexes only:

```bash
bash scripts/deploy-firestore.sh fitmacros-219b1
```

Backend Firebase deploy, including Functions:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

Full Firebase deploy, including Storage rules:

```bash
bash scripts/deploy-firebase-full.sh fitmacros-219b1
```

Post-deploy backend verification:

```bash
bash scripts/verify-firebase-backend.sh fitmacros-219b1
```

The Firestore-only script runs emulator tests and never touches Functions. Backend/full scripts run Firestore tests, Functions tests, and post-deploy verification before completing. Deploy Firebase before releasing any frontend that depends on new Functions, Firestore rules, indexes, Storage rules, or allowlist configuration.

## Current mobile status

Expo CNG now owns generated native projects. Root `ios/` and `android/` are intentionally absent from the repository and excluded from handoff ZIPs/EAS source uploads; `app.config.ts` and `eas.json` are the native configuration source of truth. Legacy Vite/Capacitor runtime material is not part of the forward repository; rollback/reference safety lives in the separately frozen legacy rollback artifact.

Phase 2A–2K are source-implemented. Phase 2C owns native Stack-over-Tabs navigation; Phase 2D keyboard/forms/composers; Phase 2E virtualized lists; the corrective pass binds real product features/data; Phase 2F motion/haptics; Phase 2G charts; Phase 2H camera/scanner; Phase 2I RevenueCat; Phase 2J analytics/crashes/notifications/consent; and Phase 2K AdMob. Their dependency-backed/native runtime/device/provider/store/privacy checks are not yet formally closed. Use the phase-specific validators and the post-Phase-2K validation plan before any Phase 2L work. EAS Update is not activated yet.

## Cleanup rule

Do not delete files only because they look old. Verify source references first. For intentional removals, update `DELETIONS.md` with the reason, replacement owner, and validation notes.

## Development rule

Use small, reviewable changes. Prefer shared components, shared helpers, shared route manifests, and shared style owners. Do not mix unrelated refactors into a requested fix.

## Native Phase 3 pre-release status

Repo-side native release hardening now includes branded iOS/Android assets, production login deep-link handling, Android launch/security hardening, and `npm run native:release:validate`. Store-console signing, associated-domain files with real identifiers, real RevenueCat store products, and physical-device QA remain external release requirements. See `docs/updates/mobile/native-phase-6-release-readiness.md`.

### Emergency Firebase backend deployment

If the deployed frontend is calling server-owned daily-log endpoints and the live app shows CORS/function-load failures, deploy the matching backend from the repo root:

```bash
bash scripts/deploy-firebase-backend.sh fitmacros-219b1
```

The helper installs production Firebase Functions dependencies from the committed lockfile, runs Functions tests, deploys Functions/Firestore rules/indexes together, then verifies production-origin CORS on the server-owned daily-log and template endpoints.


## Production readiness

Run the repository-owned readiness gate before a production handoff:

```bash
npm run production:readiness:validate
npm run release:validate
```

See `docs/release/production-readiness.md` for the verified baseline and intentionally deferred dependency upgrades.


Phase 2J source checkpoint: native analytics/Crashlytics/notifications/consent is implemented; runtime/device/store evidence and Functions deployment remain deferred.


Phase 2K source checkpoint: native AdMob is integrated under consent + Premium gates; runtime/device/store privacy validation remains deferred.
