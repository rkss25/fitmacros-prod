# fitmacros React Native migration status

Last updated: 2026-09-04

## Current migration phase

**Phase 1B complete — foundation accepted; Phase 1C is next and not yet started**

Status: **Phase 1B.6 is accepted from the completed StackBlitz integration-gate evidence. The deterministic gate passed source/assets, the Phase 1B.1–1B.5 foundation chain, 45/45 focused Brain/runtime tests, TypeScript, Expo static export + generated SEO/PWA validation, isolated clean CNG/prebuild generation, lint, 1347/1347 full tests, and the legacy Vite production build with 29-route prerender/SEO validation. No product feature has migrated and no production/native-project ownership has transferred. Phase 1C is the next authorized checkpoint and has not started.**

Phase 1B.6 integrates the completed Phase 1B.1–1B.5 foundation as one gate. It does not add feature behavior: Expo routes remain placeholders, React/Vite/Capacitor remains production/reference, and native provider implementations remain deferred.

The corrected Phase 1B.6 rerun closed that title-serialization issue and completed the full deterministic gate. Expo emitted 100 static route outputs, `expo:web:validate` passed, isolated CNG generated clean iOS/Android projects outside the committed Capacitor directories, lint passed, the full suite passed 246/246 files and 1347/1347 tests, and the legacy Vite build prerendered and validated all 29 public SEO routes. Expo Doctor separately reported two external-service failures plus a StackBlitz workspace warning that `.expo` was not ignored. The canonical repository already contains `.expo/` in the root `.gitignore`, repository hygiene explicitly enforces that rule and rejects tracked/generated `.expo`, and the handoff ZIP contains no `.expo`; therefore no duplicate source ignore edit is required. A Git-backed workspace that previously tracked `.expo` must untrack that generated state locally before commit.

## Source-of-truth checkpoint

- Phase 1B.6 input checkpoint: `fitmacros_react_native_migration_phase1b5_corrective_full_repo_2026-09-04.zip`
- Phase 1B.6 input SHA-256: `c169c6418ba073232d76ffa02c61f55c758da4a218715d3eb055eb127c8aaac9`
- Original Phase 1B.5 parent checkpoint: `fitmacros_react_native_migration_phase1b4_platform_service_adapters_full_repo_2026-09-03.zip`
- The repository retains the user-supplied StackBlitz dependency state in which Expo corrected React Native to `0.86.3`.
- Phase 1B.6 changes validation/scripts/documentation only; it adds no dependency, so `package-lock.json` remains unchanged.
- Uploaded archives contain no `.git` metadata, so Git branch/tag operations cannot be truthfully performed or verified here.

The actual GitHub-backed workspace must continue to preserve the immutable pre-migration recovery point and migration branch required by `CHECKPOINTS.md`.

## Current production/reference architecture

**React + Vite + Capacitor remains the live production/reference architecture.**

- `src/main.jsx` still boots `src/legacy-app/App.jsx`.
- `src/legacy-app/**`, `src/components/**`, `src/features/**`, `src/stores/**`, `src/lib/**`, `src/core/engine/**`, and `src/domain/**` remain the current product implementation.
- `vite.config.js`, `index.html`, `vercel.json`, current SEO/prerender scripts, and the current Vite `npm run build` remain the production web/PWA path.
- `capacitor.config.json`, committed `ios/**`, and committed `android/**` remain the live/reference native projects.
- Firebase, Functions, Firestore rules/indexes, Storage rules, Paddle, RevenueCat Capacitor, ads runtime, consent, and analytics implementations are unchanged. Canonical Brain calculations and domain business semantics are unchanged; the only edit to a pre-existing canonical domain module is a runtime-safe capability probe in `src/domain/templateUsageLimits.js`; `src/domain/indexPublic.js` is a new re-export-only public barrel so importing the canonical domain does not assume `window.localStorage` exists.

No Vercel production deployment, Firebase deployment, EAS build, in-place Expo Prebuild, or native application cutover is part of Phase 1B.6.

## Phase 1B.1–1B.3 carry-forward state

The user explicitly authorized Phase 1B.4 from the delivered Phase 1B.3 checkpoint. Earlier environment-limited validation remains recorded rather than retroactively claimed:

- the StackBlitz dependency install and `expo install --check` produced the authoritative SDK-compatible root lockfile with React Native `0.86.3`.
- Phase 1B.2 fixed the Metro ESM/CommonJS loader problem by using `metro.config.cjs`.
- `.easignore` protects the committed Capacitor `ios/` and `android/` folders from future EAS/CNG upload ownership.
- corrected StackBlitz evidence now closes the TypeScript, focused Brain/runtime, full Vitest, and legacy Vite build gaps through Phase 1B.5.
- Expo Doctor local checks are clean in the corrected run; its two remaining failures are online-service fetch/server failures.
- native compilation remains deferred until a native-capable environment.

The Phase 1B foundation evidence is now closed for source, dependency-backed web/runtime validation, and isolated CNG generation. Xcode/Gradle compilation, simulator/device behavior, EAS, and deferred native provider parity remain later native-capable gates and are not retroactively claimed by Phase 1B.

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
- [x] Phase 1B.3 — dependency-backed Expo static export + export validator completed from the complete Phase 1B.6 workspace
- [x] Phase 1B.4 — platform service adapters source boundary implemented
- [x] Phase 1B.4 — dependency-backed adapter/config/typecheck validation closed; Doctor external-service limitations documented separately
- [x] Phase 1B.5 — Brain/domain/runtime compatibility source boundary implemented
- [x] Phase 1B.5 — dependency-backed StackBlitz validation executed and failures captured
- [x] Phase 1B.5 — corrected Brain/domain/runtime/typecheck/Vite rerun passes (45/45 focused tests, 1347/1347 full tests, TypeScript clean, Vite build + 29-route SEO clean)
- [x] Phase 1B.6 — source integration gate implemented
- [x] Phase 1B.6 — complete deterministic integration gate accepted: Expo export/SEO, isolated CNG, lint, 1347/1347 tests, and legacy Vite build passed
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

1. **Expo static export evidence:** the corrected StackBlitz run reached Expo export with Metro/config/type/runtime checks clean, but that workspace was missing `public/food-icons/chicken-breast.webp`. The full repository source of truth contains the file and all 110 canonical food icons; Phase 1B.6 now validates exact registry/disk asset parity before export.
2. **Expo Doctor online checks:** corrected StackBlitz validation reached 19/21. The two failures were external fetch/server failures for Expo config schema and React Native Directory metadata; local Metro/config/package checks no longer failed.
3. **Git recovery proof:** uploaded ZIPs have no `.git`; immutable pre-migration tag/legacy branch/migration branch must be verified in the GitHub-backed workspace.
4. **Mixed legacy native folders:** committed Capacitor `ios/` and `android/` remain intentionally present. `.easignore` protects future EAS/CNG uploads; do not run `expo prebuild` over the repo folders in place.
5. **Visual baseline evidence:** representative screenshots remain deferred and become mandatory before presentation-feature migration.
6. **Native compile evidence:** Phase 1B.6 can validate clean CNG generation in an isolated temporary copy, but Xcode/Gradle compilation, simulator/device launch, and EAS remain deferred to a native-capable environment.

## Last approved migration checkpoint

**Phase 1B.6 — foundation integration gate accepted.**

The completed deterministic gate is the accepted foundation checkpoint. Earlier Phase 1B source/dependency evidence is preserved in this file for history; do not restart from an older Phase 1B ZIP.

## Next authorized migration checkpoint

**Phase 1C — feature-by-feature migration, beginning with onboarding + profile fundamentals.**

Do not begin Phase 1C from an older repository. Use the approved complete Phase 1B.6 ZIP and preserve the current React/Vite/Capacitor production/reference runtime until the later explicit cutover gate.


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

### Prior-candidate failures and corrective resolution

The first Phase 1B.5 candidate exposed one engine-boundary test placement defect, missing Vite `@ -> src` alias resolution, four TypeScript compatibility errors, and a stale `metro.config.js` retained in the merged StackBlitz workspace. The corrective checkpoint fixed those issues without changing canonical Brain production code or dependency versions.

### Final corrected StackBlitz acceptance evidence

- `npm ci` completed successfully from the committed lockfile with the known non-fatal Expo/React Native worklets peer warning.
- `npm run expo:foundation:validate` passed, including routing, web source, platform adapters, Brain/runtime source, Expo config, and dependency checks.
- `expo install --check` reported dependencies are up to date.
- `npm run expo:brain:test` passed 10/10 files and 45/45 tests.
- `npm run expo:typecheck` passed with no errors.
- `npm run lint` completed without an error.
- `npm run test` passed 246/246 files and 1347/1347 tests.
- `npm run build` passed, transformed 3257 modules, prerendered all 29 public routes, and passed SEO validation.
- Expo Doctor reached 19/21 checks; the two failures were explicit external fetch/server failures for Expo config schema and React Native Directory metadata.
- Expo static export reached file-copy work but the StackBlitz workspace lacked one binary public icon; that is carried into Phase 1B.6 asset-integrity/export gating rather than treated as a Brain/runtime defect.

Phase 1B.5 is therefore accepted. No Xcode/Android/EAS/device validation is claimed.


## Validation record — Phase 1B.6

### Final accepted StackBlitz evidence

- `npm run expo:integration:source:validate` passed, including exact 110-icon public-asset parity and no feature/native ownership drift.
- the complete Phase 1B.1–1B.5 foundation/config/dependency chain passed and `expo install --check` reported dependencies are up to date.
- `npm run expo:brain:test` passed 10/10 files and 45/45 tests.
- `npm run expo:typecheck` passed with no errors.
- `npm run expo:web:build` completed, emitted 100 static route outputs, stamped the service worker, and `npm run expo:web:validate` passed after the title validator was corrected to compare canonical text independent of harmless React Helmet attributes.
- `npm run expo:native:prebuild:validate` passed; clean Expo iOS/Android projects were generated only in a temporary workspace and the committed Capacitor native projects remained untouched.
- lint passed.
- the full Vitest suite passed 246/246 files and 1347/1347 tests.
- the legacy Vite production build passed, transformed 3257 modules, prerendered all 29 public routes, and passed SEO validation for all 29 crawler-readable routes.
- Expo Doctor separately reached 18/21 in the StackBlitz workspace. Two failures were explicit external-service failures (Expo config schema fetch and React Native Directory metadata). The third warning said `.expo` was not ignored, but the canonical repository already contains `.expo/` in root `.gitignore`, `validate-repo-hygiene.mjs` enforces it, generated-artifact validation rejects `.expo`, and the accepted ZIP contains no `.expo`. This is recorded as workspace Git/generated-state drift rather than a missing source rule.
- Xcode compile, Android Gradle compile, simulators/devices, EAS, and deferred native-provider parity remain later native-capable gates; Phase 1B does not claim them.

Phase 1B.6 is accepted. Phase 1C is the next authorized checkpoint and has not started.
