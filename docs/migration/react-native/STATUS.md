# fitmacros React Native migration status

Last updated: 2026-09-04

## Current migration phase

**Phase 1B.5 — Brain/domain/runtime compatibility only**

Status: **corrective checkpoint implemented after dependency-backed StackBlitz validation exposed migration-boundary issues. The canonical Brain engine itself remains unchanged. Source guardrails now pass with fixes for Vite alias resolution, platform-suffixed TypeScript declarations, neutral shell typing, projection-wrapper typing, and the scenario-parity test boundary. A clean StackBlitz rerun is still required before Phase 1B.5 can be approved.**

Phase 1B.5 establishes a platform-neutral TypeScript runtime boundary around the existing canonical Brain/domain code, extracts the pure engine-output state bridge from the legacy Zustand selector file, and adds parity/source guards without redesigning formulas, recommendations, Firebase contracts, UI, or provider behavior.

## Source-of-truth checkpoint

- Corrective repository input: `fitmacros_react_native_migration_phase1b5_brain_domain_runtime_compatibility_full_repo_2026-09-04.zip`
- Corrective input SHA-256: `dd7a8f44ef57601eb0af8f02f92f8b28ae1c8c7cfc787907362d6fa8200d247f`
- Original Phase 1B.5 parent checkpoint: `fitmacros_react_native_migration_phase1b4_platform_service_adapters_full_repo_2026-09-03.zip`
- The repository retains the user-supplied StackBlitz dependency state in which Expo corrected React Native to `0.86.3`.
- Phase 1B.5 adds runtime/domain/state source contracts, tests, validators, and package scripts only; it adds no dependency, so `package-lock.json` remains unchanged.
- Uploaded archives contain no `.git` metadata, so Git branch/tag operations cannot be truthfully performed or verified here.

The actual GitHub-backed workspace must continue to preserve the immutable pre-migration recovery point and migration branch required by `CHECKPOINTS.md`.

## Current production/reference architecture

**React + Vite + Capacitor remains the live production/reference architecture.**

- `src/main.jsx` still boots `src/legacy-app/App.jsx`.
- `src/legacy-app/**`, `src/components/**`, `src/features/**`, `src/stores/**`, `src/lib/**`, `src/core/engine/**`, and `src/domain/**` remain the current product implementation.
- `vite.config.js`, `index.html`, `vercel.json`, current SEO/prerender scripts, and the current Vite `npm run build` remain the production web/PWA path.
- `capacitor.config.json`, committed `ios/**`, and committed `android/**` remain the live/reference native projects.
- Firebase, Functions, Firestore rules/indexes, Storage rules, Paddle, RevenueCat Capacitor, ads runtime, consent, and analytics implementations are unchanged. Canonical Brain calculations and domain business semantics are unchanged; the only edit to a pre-existing canonical domain module is a runtime-safe capability probe in `src/domain/templateUsageLimits.js`; `src/domain/indexPublic.js` is a new re-export-only public barrel so importing the canonical domain does not assume `window.localStorage` exists.

No Vercel production deployment, Firebase deployment, EAS build, Expo Prebuild, or native application cutover is part of Phase 1B.5.

## Phase 1B.1–1B.3 carry-forward state

The user explicitly authorized Phase 1B.4 from the delivered Phase 1B.3 checkpoint. Earlier environment-limited validation remains recorded rather than retroactively claimed:

- the StackBlitz dependency install and `expo install --check` produced the authoritative SDK-compatible root lockfile with React Native `0.86.3`.
- Phase 1B.2 fixed the Metro ESM/CommonJS loader problem by using `metro.config.cjs`.
- `.easignore` protects the committed Capacitor `ios/` and `android/` folders from future EAS/CNG upload ownership.
- a fresh post-1B.2 online `expo-doctor`, full Expo typecheck, legacy lint/test/build, and native compilation were not completed in this AI environment.

Those deferred checks stay open until they run against a dependency-capable/native-capable copy of the current approved repository.

## Phase 1B.3 web/PWA/SEO foundation now present

| Area | Universal implementation | Status |
| --- | --- | --- |
| Expo web output | `app.config.ts` sets Metro + `web.output = 'static'` | implemented |
| Root web HTML | `src/app/+html.tsx` | manifest, theme/mobile metadata, favicon/touch icon, Inter preconnect/font, static AdSense account verification; no route-global canonical |
| Route SEO bridge | `src/web/seo/RouteSeo.web.tsx` | uses Expo Router `Head` and the verified legacy SEO contract instead of duplicating metadata |
| Native SEO boundary | `src/web/seo/RouteSeo.native.tsx` | deliberate no-op; browser head code does not enter native runtime |
| Article static generation | `src/app/(public)/articles/[slug].tsx` + `src/web/seo/articleStaticParams.ts` | all known article slugs derive from the current article registry through `generateStaticParams` |
| PWA web bootstrap | `src/web/pwa/WebPlatformBootstrap.web.tsx` | mounts existing fitmacros service-worker registration only on web |
| Native PWA boundary | `src/web/pwa/WebPlatformBootstrap.native.tsx` | no-op |
| Service worker build assets | `public/sw.js` | preserves Vite `/assets/` behavior and adds Expo `/_expo/static/` handling |
| Service worker registration | `src/lib/pwa/registerServiceWorker.js` | retains legacy behavior, supports Vite + Expo production detection, and registers even when hydration occurs after `window.load` |
| Static root assets | existing `public/` | manifest, service worker, offline page, robots, sitemap, ads.txt, icons/brand assets stay at stable root URLs and are expected to copy into Expo `dist/` |
| Expo web build command | `npm run expo:web:build` | content/SEO generation → source guard → `expo export --platform web` → service-worker build stamp → export validation |
| Expo web validator | `scripts/validate-expo-web-foundation.mjs` | validates source contract and, when `dist/` exists, static route HTML/root assets/metadata/noindex/article outputs |
| Vercel candidate | `vercel.expo-preview.json` | production-like migration preview config: `npm run expo:web:build`, `dist`, clean URLs, current headers/CSP, Firebase auth rewrite, no Vite SPA/prerender rewrites |
| Production Vercel config | `vercel.json` | intentionally unchanged and still owned by the live Vite deployment |

## SEO behavior established by the foundation

The Expo route placeholders now emit web metadata from the same current route contract used by the legacy application:

- indexable public routes retain their current title, description, canonical URL, and `index, follow` intent.
- utility routes retain their current noindex intent and canonical URL where the current contract defines one.
- protected routes emit `noindex, nofollow, noarchive` and no canonical URL.
- unknown/reserved migration routes such as `/onboarding`, `/feedback`, and `/install-app` use the fallback noindex metadata in generated HTML; the Expo Vercel candidate also applies noindex response headers to those paths.
- the 16 current article slugs are the static-parameter source for Expo article HTML generation.

Structured-data/content parity is **not** claimed in Phase 1B.3 because the real public screen/content migration has not begun. The current Vite prerender remains the production/reference source for meaningful public HTML and JSON-LD until the relevant feature migration checkpoints.

## PWA behavior established by the foundation

- the existing manifest, offline page, icons, `ads.txt`, robots, sitemap, and service worker remain the authoritative web root assets.
- the service worker retains existing network-only treatment for Firebase/Auth/Functions, Paddle, ads, analytics, and Sentry-related endpoints.
- Expo/Metro `/_expo/static/` build assets are now recognized by the cache safety logic while legacy Vite `/assets/` remains supported during the dual-runtime window.
- the Expo web root mounts service-worker registration through a `.web.tsx` boundary; native does not import/register browser PWA behavior.
- current install/update/offline/recovery product UI is not migrated yet; only the web runtime foundation needed to preserve that contract is established.

## Vercel migration safety

`vercel.json` is still the production Vite configuration and is not changed by Phase 1B.3.

`vercel.expo-preview.json` exists only as the Expo migration candidate configuration. It deliberately:

- builds with `npm run expo:web:build`.
- publishes `dist`.
- enables clean URLs for Expo static `.html` output.
- preserves the current header/CSP set.
- preserves the Firebase `/__/auth/*` reverse proxy.
- omits Vite-specific public-page rewrites and the SPA catch-all because Expo static output is route HTML, not the legacy Vite SPA/prerender arrangement.

It must not replace production `vercel.json` until a later explicitly approved production cutover checkpoint.

## Phase 1B.4 platform service adapters now present

| Concern | Shared boundary | Web provider | Native provider state |
| --- | --- | --- | --- |
| Adapter metadata | `src/platform/serviceAdapter.ts` | common immutable status/implementation envelope | same contract |
| Auth | `src/platform/auth/**` | delegates to current Firebase JS Auth owner | React Native Firebase Auth reserved; pending, no Capacitor fallback |
| Firebase repositories/data | `src/data/contracts/firebaseDataService.ts`, `src/data/firebase/**` | delegates to existing profile/onboarding/daily-log/target/template/billing/Brain-memory/weight/image/etc. repositories | React Native Firebase reserved; repository implementation pending |
| Billing | `src/platform/billing/**` | Paddle + current billing runtime | RevenueCat React Native reserved; current Capacitor RevenueCat implementation excluded |
| Analytics | `src/platform/analytics/**` | current GA4/observability analytics owner | native analytics provider pending; browser GA runtime excluded |
| Ads | `src/platform/ads/**` | current AdSense policy/provider owner | AdMob reserved; pending and not installed |
| Consent | `src/platform/consent/**` | current web consent runtime/storage | native consent/storage model pending; browser cookie/localStorage mechanics not copied |
| Camera | `src/platform/camera/**` | current browser media/ZXing camera owner | Expo Camera reserved; pending and not installed |
| Key/value storage | `src/platform/storage/**` | safe async wrapper over browser localStorage | AsyncStorage/SecureStore reserved; pending and not installed |
| Links | `src/platform/links/**` | browser URL boundary | active adapter using already-installed `expo-linking` |
| Haptics | `src/platform/haptics/**` | intentional no-op | Expo Haptics reserved; pending and not installed |
| Notifications | `src/platform/notifications/**` | browser capability/status boundary only | Expo Notifications reserved; pending and not installed |

The adapters are **not wired into `src/app/**`, product features, Zustand stores, Brain/domain consumers, or legacy production startup** in this checkpoint. That non-use is intentional: Phase 1B.4 creates architectural seams without changing product behavior.

Native adapters must not import the current Capacitor auth/billing/link/keyboard implementations or browser-only Firebase/Paddle/AdSense/ZXing/GA4 code. Where a native provider is not yet authorized/installed, the adapter reports `pending` with `implementation: null` instead of pretending parity.

## Phase 1B.5 Brain/domain/runtime compatibility now present

| Concern | Universal owner | Phase 1B.5 result |
| --- | --- | --- |
| Canonical Brain formulas/orchestration | `src/core/engine/**` | unchanged; `publicRuntime.js` / `indexPublic.js` remain the only approved external engine surfaces |
| Canonical domain rules | `src/domain/**` | preserved; `src/domain/indexPublic.js` adds one tree-shakeable public domain boundary without copying formulas |
| Universal Brain runtime | `src/runtime/brain/**` | typed wrappers delegate to the existing public Brain runtime and preserve the additive engine contract |
| Runtime state input | `src/runtime/state/**` | platform-neutral snapshot contract supplies profile/target/log/range/weight/phase/memory/strategy inputs without importing Zustand, Firebase, React, or browser/native SDKs |
| Universal domain runtime | `src/runtime/domain/domainRuntime.ts` | re-exports the canonical domain public boundary; no second domain implementation |
| Legacy Zustand compatibility | `src/stores/coreEngine.selectors.js` | React/store hook orchestration remains live, but its pure `buildSelectedCoreEngineOutput` now delegates to the universal runtime boundary instead of owning a duplicate engine orchestration path |
| Template usage domain storage probe | `src/domain/templateUsageLimits.js` | direct `window.localStorage` dependency replaced with a guarded `globalThis` capability probe; current web behavior is preserved while module import remains safe when localStorage is absent |
| Regression evidence | existing 31 Brain scenarios + engine-owned runtime parity tests | StackBlitz executed the suite and confirmed the canonical scenario/public-runtime tests pass, while exposing one boundary-test placement defect that is now corrected without weakening the boundary rule; a clean rerun remains required |

No Brain formula, recommendation rule, target authority, projection calculation, durable-memory schema, or strategy lifecycle behavior was redesigned. No feature route consumes the runtime boundary yet; feature migration remains Phase 1C+.

## What Phase 1B.5 deliberately does not do

- no product screen or Expo route is wired to the Brain/domain runtime yet.
- no Zustand store is migrated wholesale; only the pure engine-output builder is extracted to the universal runtime boundary while existing hooks/state side effects remain in the legacy store layer.
- no Firebase repository/provider is consumed from Brain/domain/runtime code.
- no native provider dependency is installed or initialized.
- no Brain formula, recommendation, projection, target, adherence, consistency, memory, strategy, or coaching rule is redesigned.
- no Firestore schema/rule/index, Function contract, billing, ads, analytics, consent, PWA, SEO, or deployment behavior is changed.
- no production Vercel configuration or domain cutover is performed.
- no Expo Prebuild/EAS/native compile is performed.

## Migration phase checklist

- [x] Phase 1A — migration control baseline documentation/inventory created
- [ ] Phase 1A Gate 1 visual/native-environment evidence fully closed
- [x] Phase 1B.1 — Expo universal foundation code/config created
- [x] Phase 1B.1 — dependency/lockfile blocker closed with StackBlitz-generated package state
- [x] Phase 1B.2 — standard Expo Router tree and platform shells implemented
- [ ] Phase 1B.2 — all dependency-backed/native deferred validation evidence closed
- [x] Phase 1B.3 — web/PWA/SEO source foundation implemented
- [ ] Phase 1B.3 — dependency-backed Expo static export + export validator completed
- [x] Phase 1B.4 — platform service adapters source boundary implemented
- [ ] Phase 1B.4 — dependency-backed typecheck/Doctor validation closed
- [x] Phase 1B.5 — Brain/domain/runtime compatibility source boundary implemented
- [x] Phase 1B.5 — dependency-backed StackBlitz validation executed and failures captured
- [ ] Phase 1B.5 — corrected Brain/domain/runtime/typecheck/web/Vite rerun passes
- [ ] Phase 1B.6 — foundation integration gate
- [ ] Phase 1C+ — feature-by-feature migration
- [ ] Phase 1 full web/PWA parity/cutover
- [ ] Phase 2 — native mobile completion and polish

## Validation record — Phase 1B.3

### Passed in this implementation environment

- `node scripts/validate-expo-foundation.mjs`
- `node scripts/validate-expo-routing.mjs`
- `node scripts/validate-expo-web-foundation.mjs --source-only`
- syntax-only TypeScript parse over the touched Expo web/route files using global TypeScript `5.8.3` with `--noCheck`
- `node --check scripts/validate-expo-web-foundation.mjs`
- `node --check src/lib/pwa/registerServiceWorker.js`
- `npm run repo:hygiene:validate`
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run production:readiness:validate`
- `npm run baseline:validate`
- `npm run capacitor:validate`
- `npm run native:validate`
- `npm run domain:validate`
- `npm run content:validate` — 16 articles / 29 indexable public routes
- `npm run ads:validate`
- `npm run ads:release:validate`
- `npm run observability:validate`
- `npm run pwa:runtime`
- `npm run pwa:screen-access`
- `npm run install:validate`
- `npm run overlay:validate` — 103 checks
- `npm run release:plan -- <30 actual changed files>` — the still-legacy classifier recommends Vercel deploy, Capacitor sync, and dependency install because it sees `src/**`/`public/**`/`package.json`; those deployment/sync recommendations are intentionally **not authoritative** for this migration-only checkpoint. No production Vercel deploy or Capacitor sync is authorized.

### Dependency installation / export limitation

A root dependency install was attempted twice in this environment:

- online `npm ci --ignore-scripts --registry=https://registry.npmjs.org` exceeded the 240-second execution window.
- online production-only `npm ci --omit=dev --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org` exceeded the 300-second execution window.
- deterministic offline `npm ci --offline --ignore-scripts --no-audit --no-fund` failed because the cache does not contain `@expo/cli`.

Because a trustworthy `node_modules` tree could not be created here, the following are deferred rather than claimed:

- `npm run expo:web:build`
- generated `dist/` validation through `npm run expo:web:validate`
- `npm run expo:typecheck`
- `npm run expo:config`
- `npm run expo:deps:check`
- `npm run expo:doctor`
- current Vite `npm run lint`, `npm run test`, and `npm run build`
- full `npm run release:validate`

The static-export gate is therefore still open. A dependency-capable StackBlitz/local environment should run `npm ci` followed by `npm run expo:web:build`; the build command itself runs the Phase 1B.3 export validator.

### Native validation deferred

- clean CNG generation in an isolated/native-capable workspace
- Xcode compile / iOS Simulator / physical iPhone
- Android Gradle compile / Android Emulator / physical Android
- EAS Build / Submit / Update

## Known blockers / warnings

1. **Expo static export evidence:** StackBlitz reached the Expo export step but a stale `metro.config.js` retained in the merged workspace caused the old ESM/CommonJS error. The repository source of truth contains only `metro.config.cjs`; clean/merged workspaces must remove the superseded `.js` file before rerunning.
2. **Expo Doctor online checks:** StackBlitz reached Expo Doctor. The local Metro error came from that stale workspace file; the config-schema and React Native Directory checks also reported network/server-response failures and remain external rerun items.
3. **Git recovery proof:** uploaded ZIPs have no `.git`; immutable pre-migration tag/legacy branch/migration branch must be verified in the GitHub-backed workspace.
4. **Mixed legacy native folders:** committed Capacitor `ios/` and `android/` remain intentionally present. `.easignore` protects future EAS/CNG uploads; do not run `expo prebuild` over the repo folders in place.
5. **Visual baseline evidence:** representative screenshots remain deferred and become mandatory before presentation-feature migration.
6. **Brain/runtime acceptance rerun:** StackBlitz executed the focused and full suites. Canonical Brain scenario/public-runtime coverage passed, but the prior candidate had one runtime test importing an internal scenario fixture, one Vite alias-resolution defect, and four TypeScript errors. Those issues are corrected in this candidate; the same dependency-backed commands must now be rerun cleanly before approval.

## Last approved migration checkpoint

**Phase 1B.4 — platform service adapters only.**

The user's Phase 1B.5 instruction explicitly authorizes continuation from the delivered Phase 1B.4 full-repository checkpoint. Earlier dependency-backed validation gaps remain tracked; they are not a reason to restart from an older checkpoint.

## Current candidate checkpoint

**Phase 1B.5 — Brain/domain/runtime compatibility only.**

## Next authorized migration checkpoint after Phase 1B.5 approval

**Phase 1B.6 — foundation integration gate only.**

Do not begin Phase 1B.6 from an older repository. Use the approved complete Phase 1B.5 ZIP and preserve the current React/Vite/Capacitor production/reference runtime until explicit cutover.


## Validation record — Phase 1B.4

### Passed in this implementation environment

- `node scripts/validate-platform-service-adapters.mjs` — passed; verifies all required `.web.ts`/`.native.ts` pairs, shared contracts, web delegation owners, native-provider reservations, no browser/Capacitor leakage into native adapters, no deferred native-provider dependency installation, and no premature feature/store/Brain consumption.
- `node scripts/validate-expo-foundation.mjs` — passed.
- `node scripts/validate-expo-routing.mjs` — passed.
- `node scripts/validate-expo-web-foundation.mjs --source-only` — passed.
- repository/static validators listed in `VALIDATION-MATRIX.md` were rerun for this checkpoint.
- `npm run release:plan -- <52 actual changed files>` reported no Firebase deployment, but the still-legacy classifier recommends Vercel deployment, Capacitor sync, and dependency installation because it classifies any `src/**` and `package.json` change as runtime-impacting. Those recommendations are not authoritative for this adapter-only migration checkpoint: no production Vercel deployment or Capacitor sync is authorized, and Phase 1B.4 changes no dependency versions.

### Dependency/native evidence still deferred

- Phase 1B.4 adds no dependency and leaves the synchronized `package-lock.json` unchanged.
- a clean online `npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org` was attempted for this checkpoint and exceeded the 180-second execution window; no generated `node_modules` tree was retained in the repository handoff.
- a clean dependency-backed `npm run expo:typecheck`, `npm run expo:doctor`, `npm run expo:web:build`, Vite lint/tests/build, and full release validation must still be run in a dependency-capable environment before those checks are claimed.
- React Native Firebase, RevenueCat React Native, Expo Camera, AsyncStorage/SecureStore, Expo Haptics, Expo Notifications, and AdMob are intentionally **not installed** by this checkpoint.
- no Xcode/Android/EAS/device validation was performed or claimed.
## Validation record — Phase 1B.5

### User-run StackBlitz evidence from the prior candidate

- `npm ci` completed successfully with the known non-fatal Expo/React Native worklets peer warning.
- `npm run expo:brain:validate` passed and verified all 31 named Brain scenarios.
- `npm run expo:brain:test` reached 44/45 passing tests; the only failure was `engineBoundary.test.js`, correctly rejecting `src/runtime/brain/brainRuntime.test.ts` importing the internal `brainScenarioFixtures` module.
- full `npm run test` reached 244/246 passing files and 1341/1342 passing tests; the failures were the same engine-boundary defect plus Vite/Vitest inability to resolve the new `@/` runtime imports.
- `npm run expo:typecheck` reported exactly four errors: unresolved platform-suffixed `RouteSeo` and `WebPlatformBootstrap` modules, missing `RouteShellKind` import, and an overly narrow inferred JS signature for projection guidance.
- `npm run build` failed because Vite had no `@ -> src` alias even though TypeScript/Expo did.
- `npm run expo:web:build` and Expo Doctor encountered the old `exports is not defined` Metro error because the StackBlitz workspace retained a superseded `metro.config.js` from an earlier merged checkpoint; the delivered repository itself contains only `metro.config.cjs`. Expo Doctor also had two network-backed check failures.

### Corrective changes in this candidate

- `vite.config.js` now resolves `@` to `src`, aligning Vite/Vitest with the Expo/TypeScript path contract.
- scenario-fixture parity coverage moved to `src/core/engine/scenarios/brainRuntimeParity.test.ts`; the runtime-layer test now stays on the public Brain boundary, so the architecture rule is preserved rather than weakened.
- `RouteSeo.d.ts` and `WebPlatformBootstrap.d.ts` provide TypeScript declarations for Metro's `.web.tsx` / `.native.tsx` runtime resolution without creating neutral runtime implementations.
- `PlatformRouteShell.tsx` imports its missing `RouteShellKind` type.
- `brainRuntime.ts` adapts the JS-inferred projection-guidance signature at the TypeScript compatibility boundary; canonical `src/core/engine/publicRuntime.js` remains unchanged.
- the Phase 1B.5 and web-foundation source validators were strengthened to enforce these corrections.

### Passed in this implementation environment after the corrective changes

- `node scripts/validate-expo-foundation.mjs`
- `node scripts/validate-expo-routing.mjs`
- `node scripts/validate-expo-web-foundation.mjs --source-only`
- `node scripts/validate-platform-service-adapters.mjs`
- `node scripts/validate-brain-runtime-compatibility.mjs` — verifies all 31 canonical named Brain scenarios remain present.
- a static reproduction of `engineBoundary.test.js` passed with zero violations.
- touched TypeScript/TSX/declaration files passed syntax/transpile parsing with the available global TypeScript compiler.
- canonical Brain production source was not changed by this corrective delta.
- a clean `npm ci --no-audit --no-fund` was attempted again in this AI environment and exceeded the 240-second execution window; no `node_modules` tree was retained.
- `npm run release:plan -- <15 corrective files>` reported no Firebase deployment; its Vercel/Capacitor/dependency recommendations remain legacy-classifier false positives for this migration-only corrective checkpoint.

### Acceptance evidence still required

Run the same StackBlitz dependency-backed gate again from this corrected repository: `npm ci`, `npm run expo:foundation:validate`, `npm run expo:brain:test`, `npm run expo:typecheck`, `npm run expo:doctor`, `npm run expo:web:build`, `npm run lint`, `npm run test`, and `npm run build`. If the workspace was updated by merging ZIP contents, delete any stale root `metro.config.js` first; the repository source of truth uses `metro.config.cjs`. No Xcode/Android/EAS/device validation is claimed here.

