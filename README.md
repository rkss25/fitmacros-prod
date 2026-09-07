## Current universal migration checkpoint — 2026-09-07

Phase 1I is explicitly accepted for migration sequencing while its formal dependency-backed/native evidence remains deferred. Phase 1J web-only integrations is now the active implementation candidate: Paddle, AdSense, Turnstile, GA4 and Sentry stay behind explicit `.web` platform/provider boundaries, the Expo `/contact` route restores the existing provider-backed Contact form, and universal/native paths remain free of browser-provider initialization. Run `npm run migration:phase1j:validate` for the accumulated dependency-backed chain. Stop before Phase 1K in this session.

# fitmacros

fitmacros is currently a React + Vite + Firebase production/reference web/PWA application while an approved Expo + React Native + React Native Web migration is developed in the same repository. Phase 1A is closed with item 4 runtime screenshots explicitly waived rather than falsely marked complete. Phase 1B is accepted and native-project ownership has transferred to Expo CNG under the explicit backup-recovery exception. Phase 1C and Phase 1D are accepted under their recorded Workflow 1 gates. On 2026-09-07 the user explicitly accepted Phase 1E, Phase 1F, Phase 1G, Phase 1H and Phase 1I for migration sequencing while their formal/dependency-backed evidence remains deferred as recorded. Phase 1J — web-only integrations — is the active implementation candidate; it isolates browser providers behind `.web` adapters without changing provider/product semantics or production ownership. Native provider/polish completion remains Phase 2.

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

## Universal migration foundation commands

The historical internal `Phase 1B.6` deterministic gate remains useful regression evidence, but it is not a controlling master-plan phase. Use the dedicated `PHASE-1*.md` ledgers for current truth. Phases 1B–1D are accepted; Phase 1E through Phase 1I are user-authorized for sequencing with their formal/dependency-backed evidence deferred as recorded; Phase 1J web-only integrations is the active candidate. `npm run migration:phase1j:validate` intentionally chains the deferred earlier gates before the Phase 1J focused tests, typecheck, Expo web export and PWA checks. Actual iOS/Android compile/launch proof remains separate native evidence.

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
npm run expo:start
npm run expo:web
```

Root `ios/` and `android/` are now CNG-generated/ignored outputs rather than repository source. Use `npm run expo:native:prebuild:validate` for isolated generation proof; run direct Prebuild only when a native-capable task actually requires generated projects. Xcode/Gradle compilation remains a separate native-capable validation step and is not implied by Phase 1B closure.

## Common commands

```bash
npm ci
npm run dev
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm run build
npm run repo:zip-local
npm run stackblitz:sync-status
npm run stackblitz:hard-sync   # destructive: reset StackBlitz to origin/main
npm run release:plan -- --git
npm run release:validate
```

`npm run repo:zip-local` packages the current local repo into a timestamped full repo ZIP while excluding `node_modules`, `functions/node_modules`, and `dist`; it intentionally keeps `.env`, `.env.*`, `functions/.env`, and `functions/.env.*` for source-of-truth handoffs.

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

Do not add placeholder slot IDs. After AdSense marks the site **Ready**, create real manual Display ad units and add only the real numeric slot IDs for the placements being enabled. Keep Auto Ads off and use the manual `AdSlot` system only. The durable checklist lives in `docs/ads/adsense-phased-implementation.md`; the current external setup status lives in `docs/updates/adsense-site-review-status.md`.

## Deployment notes

Most frontend-only changes require only a frontend deploy through the existing Vercel/GitHub workflow. Before answering whether Firebase, Vercel, or native sync is required, use the repo-owned release planner when changed files are known:

```bash
npm run release:plan -- --git
```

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

PWA screen-finalization and the repo-side Capacitor baseline shell are implemented. The repo now includes Capacitor dependencies, `capacitor.config.json`, `ios/`, and `android/`.

Native release is not complete yet. iOS builds require local macOS/Xcode validation. Android builds require local Android Studio/SDK validation. Native Google/Firebase auth is functionally verified on iOS simulator and Android emulator, but real-device QA and store-release work remain pending. Native Firebase/backend compatibility is guarded by `npm run native:phase4:validate`. Native billing separation, RevenueCat Test Store integration, and backend RevenueCat entitlement webhook hardening are guarded by `npm run native:phase5:validate` plus `npm run release:validate`; RevenueCat remains native Test Store only until real App Store / Google Play products, sandbox QA, and production webhook dashboard configuration are completed. Mobile spacing Phase 0–2, including the borderless ad-slot surface, shared bottom-nav lift, scroll-content fade geometry, and top-nav scroll-intent peek behavior, is documented in `docs/updates/mobile/mobile-spacing-refinement.md`; run `npm run cap:sync` before native testing so the native bundles include latest shared shell/ad spacing CSS. Firebase Functions must be redeployed when backend Function code or `functions/.env` allowlists change.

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
