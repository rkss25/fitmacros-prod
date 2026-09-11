# fitmacros React Native migration status

## 2026-09-11 Phase 2B — isolated CNG Firebase-config transport correction

The first development CNG run after adding the verified Firebase native client files failed inside the isolated validator workspace, not because the repository config files were missing. `app.config.ts` correctly referenced `config/firebase/development/GoogleService-Info.plist` and `google-services.json`, but `scripts/validate-expo-native-prebuild.mjs` did not copy `config/firebase/` into its temporary prebuild directory. The harness now includes that directory. The Android application-id message from the same run is secondary to the aborted iOS prebuild and is not treated as a separate identity regression.

No product/runtime/auth behavior changed. The next evidence step is a focused rerun of `npm run native:prebuild:development`; Phase 2B native provider activation remains pending.

## 2026-09-11 Phase 2B — development Firebase native registration

Phase 2B is authorized for migration sequencing while formal Phase 2A EAS/native build-and-launch evidence remains explicitly deferred. The first Phase 2B checkpoint now registers the development native Firebase clients for `app.fitmacros.app.dev` inside the existing `fitmacros-219b1` Firebase project and stores their public client configuration under `config/firebase/development/`. `app.config.ts` attaches those files only to the development variant, preserving preview/production isolation.

No native Firebase SDK/provider runtime is activated yet. RNFirebase dependencies, Google/Apple provider flows, native session/profile bootstrap, email-link completion, Universal Links/App Links and real-device auth QA remain pending. Phase 2A is not retroactively marked complete.

## 2026-09-11 Phase 2A local-validation correction — rerun required before EAS

The 2026-09-11 StackBlitz run materially advanced Phase 2A evidence but did not close the phase. Expo web development, Phase 2A source validation, resolved application variants, development CNG prebuild, and the Expo production web export all passed; the export produced 100 static routes. The aggregate Phase 2A gate failed at strict TypeScript with 10 errors in 8 files. Expo Doctor reached 17/21 with one deterministic SDK patch mismatch, two explicit network/API failures, and a `.expo` ignore/tracking discrepancy even though the repository already contains `.expo/` in `.gitignore`.

This corrective repository fixes the deterministic TypeScript owners rather than weakening strict mode: one shared CSS/CSS-module declaration contract, the canonical static-route type for Feedback navigation, a shared declaration for `ScreenCrashBoundary.resetKeys`, and finite authenticated-More key typing. It also aligns `expo` / `expo-router` to the SDK 57 patch versions reported by Doctor (`~57.0.21` / `~57.0.20`) with the corresponding lockfile patch chain. No product behavior, Brain/domain logic, Firebase contract, billing/ads/consent behavior, routing authority, native identity, EAS profile, or update policy changed.

The source ZIP has no `.git` metadata, so `.expo` tracking cannot be determined here and no duplicate ignore rule was added. This AI environment also lacks the complete npm tarball cache/network path needed for the full dependency install; npm accepted the corrected lock structure in offline mode and then stopped on an uncached `zustand@5.0.14` tarball. The required next step remains one clean StackBlitz replay: `npm ci`, `npm run migration:phase2a:validate`, `npm run native:doctor`, `npm run native:prebuild:development`, and `npm run web:build`, plus the Git tracking checks for `.expo`. EAS project linkage remains blocked until deterministic local/repository validation is clean. Phase 2A and the deferred Phase 1 native hard-exit both remain open.

## 2026-09-10 Phase 2A — native identity/build/signing implementation

The user accepted the current Expo-forward web checkpoint for migration sequencing and explicitly authorized Phase 2A. Phase 2A repository implementation is now complete: production identity remains `app.fitmacros.app`; development and preview use co-installable `.dev` / `.preview` identifiers and distinct schemes; app version starts at `1.0.0`; `runtimeVersion` uses the Expo `appVersion` policy; EAS build profiles define development/preview/production channels; production build numbers use EAS remote ownership with auto-increment; and all build profiles use EAS-managed remote signing credentials so signing secrets never become repository source.

The repository also defines iOS Simulator profiles and explicit clean-CNG validation for development/preview/production. Phase 2A does **not** activate EAS Update, native auth providers, native links, RevenueCat, camera, notifications, AdMob, or store submission.

External evidence is still required before Phase 2A is fully closed: EAS project linkage, Apple/Android credential state, Expo Doctor after this config change, fresh clean CNG generation, real iOS/Android development builds, and launch evidence. The first successful iOS/Android development build + launch evidence also closes the deferred native-viability portion of the Phase 1 hard-exit gate. See `PHASE-2A-NATIVE-IDENTITY-BUILDS.md` and `evidence/phase2a/native-identity-builds.json`.

## 2026-09-10 corrective auth entry — no restoration loader on `/login`

Live Expo verification showed that initial navigation to `/login` still displayed a full-screen spinner while Firebase restored session state. The spinner came from the shared `AuthRouteBoundary`: the session model classified initial Firebase restoration as `restoring`, and the auth route was treated the same as protected/onboarding routes. That is unnecessary because the login surface is public and safe to render before session restoration completes. The session model now renders the auth route during restoration while keeping onboarding/protected routes blocked. The existing non-sensitive pre-hydration session hint still hides `/` and `/login` for a browser already known to be authenticated until Firebase confirms the session and redirects, preventing a public/login flash for the normal returning-user path.

This is a presentation/readiness correction only. Provider progress, authenticated bootstrap, Firebase authority, route URLs, themes, feature logic and Phase 2 native-provider scope are unchanged.

## 2026-09-10 corrective build fix — protected route module resolution

The first Expo-only forward-runtime deployment exposed one cleanup regression before static export: the base onboarding/protected route files import `@/features/protected/universal/AuthenticatedFeatureRouteScreen`, but the cleanup had retained only `AuthenticatedFeatureRouteScreen.native.tsx` plus a declaration file. Expo Router's web route-context build still parses the base route modules, and Metro web does not resolve an extensionless runtime import to a native-only implementation. The React Native compile surface is now the universal `AuthenticatedFeatureRouteScreen.tsx` runtime module, so both Metro web route-context construction and native routing have a real resolvable implementation while `.web.tsx` feature routes continue to own actual web presentation. Source validators now require that universal runtime module and reject a declaration-only substitute. No Phase 1 scope or product behavior changed.


## 2026-09-10 Expo-only forward runtime ownership completion

By explicit corrective user instruction, the forward repository now uses Expo Router as the sole application router and Expo as the normal web development/build/preview/Vercel owner. `src/legacy-app`, the Vite app bootstrap/config, Capacitor app/runtime dependencies, `AuthenticatedShell`/`AppShell`, and the transitional bidirectional protected bridge are retired from the forward tree. Rollback safety is held in the separately frozen and StackBlitz-build-proven legacy repository artifact.

Protected web routes now render their feature owners directly through the Expo protected layout, `AuthenticatedSessionRuntime.web.tsx`, `AuthenticatedWebShell.web.tsx`, and `ExpoProtectedNavigationProvider.web.tsx`. Shared authenticated overlay geometry is centralized for More, ActionMenu, CustomRangeModal, and ValueInfoPopover. A non-sensitive auth-session presentation hint prevents a known authenticated browser from visibly presenting the public landing surface while Firebase restores the authoritative session.

**Phase 1 remains open.** This ownership cutover does not make the current DOM/CSS protected feature bodies shared RN/RNW implementations, and native protected routes remain generic compile surfaces rather than full feature-parity screens. Stable production parity plus real iOS/Android development compile/launch evidence remain required before the Phase 1 hard exit. The older transitional status entries below are retained as history and are superseded where they describe active Vite/Capacitor/AuthenticatedShell ownership.


Last updated: 2026-09-10

## 2026-09-10 Phase 1 corrective navigation perceived-speed checkpoint

The authenticated web navigation authority correction is retained, and this follow-up removes the remaining perceived-speed regression without changing route semantics. The protected runtime still owns one real full-screen bootstrap on initial authenticated startup, but once that exact user object has completed bootstrap, later protected route changes do not replace the mounted app chrome with `CenteredLoader`. Existing AppShell screen readiness remains the fallback for genuinely cold route/module/data states only.

The readiness boundary no longer enforces the historical 140 ms minimum skeleton display. Already-ready screens render immediately; unresolved first-load screens may show their existing content-local skeleton until ready, and released screens do not bring the initial skeleton back for later section refreshes.

The user also explicitly removed the bottom-navigation fade treatment. `BottomNav` no longer renders the scrim pseudo-element, `ContentFrame` no longer masks scrolling content, and the obsolete fade/mask tokens were removed. Physical bottom-nav clearance, safe-area spacing, keyboard/composer hide behavior, and the navigation pill itself are preserved.

This package intentionally does **not** address the separate authenticated overlay/menu geometry audit findings (date-range modal edge placement, Quick Add menu clipping, Meals action-menu placement, More-overlay desktop alignment, chart popover bounds). Those remain the next Phase 1 corrective package.

## 2026-09-10 Phase 1 corrective auth/navigation checkpoint

Live testing showed two remaining Phase 1 regressions: provider sign-in inserted an extra auth-route full-screen spinner before the real protected bootstrap loader, and the transitional bidirectional protected-route bridge allowed legacy tab state and Expo Router to compete for navigation authority. Bottom/top/More navigation could therefore enter a loader and return to `/today` instead of committing the requested canonical route.

Source is corrected without redesign: an explicit provider handoff now keeps `/login` mounted until the shared session resolves, after which the protected runtime owns the one real startup/bootstrap loader. Expo Router is now the protected web navigation authority; route changes mirror one-way into the legacy UI store only so the existing AppShell can continue rendering during corrective migration. A shared protected-navigation context lets existing UI components request canonical Expo navigation while preserving legacy-store fallback when rendered outside the Expo runtime.

This is still transitional Phase 1 architecture: protected feature presentation remains legacy DOM/CSS-owned and native protected routes remain compile surfaces. The correction removes navigation competition; it does not claim Phase 1 protected UI migration or Phase 2 native polish complete.

## 2026-09-09 post-theme-isolation web regression correction

Live verification after the first public theme isolation exposed four regressions that are now corrected in source but still require one fresh Expo web build/deployment verification: the shared fitmacros SVG mark could disappear, secondary Facebook/email login controls inherited incorrect root-theme semantic aliases inside the first public scope, Google popup login could remain stuck in the Expo startup handoff until refresh, and protected DOM/CSS screens no longer received the authenticated document theme/accent attributes formerly applied by legacy `App.jsx`.

The correction stays at shared ownership boundaries: `PublicSiteChrome.web.tsx` remains independent from authenticated preference; the public theme re-resolves its semantic aliases locally; `FitmacrosBrand.jsx` uses an SSR-safe unique gradient id; `AuthSessionProvider.web.tsx` restores the completed popup-handoff clear lifecycle; and `WebPlatformBootstrap.web.tsx` restores authenticated `data-theme` / `data-theme-preference` / `data-accent` document ownership for Expo web. The active Vercel COOP policy already remains `same-origin-allow-popups`, so no security-header weakening was made in response to browser popup warnings.

This is an ad hoc regression correction before continuing Phase 1 corrective completion. It does not claim protected RN/RNW feature migration is complete, does not retire Vite/Capacitor, and does not enter Phase 2.

## 2026-09-10 public web theme ownership clarification

Live `fitmacros.app` rendering is visibly restored after the Expo root-layout correction. Public marketing/auth web surfaces now own an **independent public theme** through `data-public-theme="default"` and `publicTheme.web.css`. The initial public palette intentionally matches the currently approved authenticated dark appearance, but it no longer reuses the authenticated `data-theme` selector or authenticated accent state. This lets the marketing site diverge later during redesign while authenticated light/dark/system and accent behavior remain unchanged.

This is a web presentation-boundary correction only. It does not advance protected-feature migration, Vite/Capacitor retirement, Firebase/provider work, or Phase 2 native scope.

## 2026-09-09 corrective production runtime blocker

The restored forward Expo baseline successfully completed `npm run web:build` in StackBlitz with 100 static routes, but `fitmacros.app` still rendered a blank browser viewport in both the normal profile and a fresh Incognito window while crawler-visible server/static HTML remained complete and DevTools showed no runtime error. This rules out a user-profile-only cache/session explanation and keeps live Phase 1 cutover verification **blocked**.

Source audit found that the custom Expo static root document omitted Expo Router's `ScrollViewStyleReset`. Expo/React Native Web requires the full-height root contract for full-screen React Navigation layouts; without it, the stack can collapse even though static HTML exists. The corrective change adds only that official root reset plus a source guard. Production must be rebuilt/redeployed and visually verified before any further cutover or legacy retirement claim.

The broader Phase 1 corrective-completion finding remains unchanged: protected web UI ownership is still mixed through the legacy compatibility bridge, native protected screens are not yet full feature-parity RN screens, and Vite/Capacitor retirement is not authorized.

## Current controlling master-plan phase

**Phase 1 corrective completion remains active. Expo application/runtime ownership and forward Vite/Capacitor retirement are complete; Phase 1 itself is not complete.**

Current verified ownership:

- Expo Router is the sole application router.
- `npm run dev`, `npm run build`, `npm run preview`, and `vercel.json` are Expo-owned.
- protected web routes render directly under `AuthenticatedSessionRuntime.web.tsx` and `AuthenticatedWebShell.web.tsx`; `ExpoProtectedNavigationProvider.web.tsx` owns canonical navigation.
- the forward tree no longer contains `src/legacy-app`, Vite application bootstrap/config, Capacitor runtime/config, `AuthenticatedShell`/`AppShell`, or the old protected compatibility sync.
- rollback is the separately frozen legacy repository proven buildable by the user in StackBlitz.

Remaining Phase 1 hard-exit work is explicit: migrate protected feature presentation to shared RN/RNW ownership in the Phase 1I feature order; replace generic native protected compile surfaces with real feature screens; stabilize authenticated web parity/performance; complete live SEO/PWA/provider smoke; and collect actual iOS/Android development compile/launch evidence. Phase 2 remains native provider/interaction/store polish explicitly deferred by the master plan.

Phase 1M evidence currently records production promotion and forward legacy retirement as passed, while stable production verification, final live SEO/PWA integration smoke, and native exit viability remain pending. See `PHASE-1M-CUTOVER.md`, `WEB-CUTOVER-CHECKLIST.md`, `LEGACY-RETIREMENT-MANIFEST.md`, `LEGACY-ROLLBACK-REPOSITORY.md`, and `evidence/phase1m/cutover-evidence.json`.


## Phase 1M pre-cutover implementation — 2026-09-08

Implemented without production promotion:

- complete machine-readable parity coverage for every current static/article route and required production integration contract;
- a lightweight Phase 1M source/readiness guard that reports external/runtime evidence as pending rather than treating it as a source failure;
- a deterministic focused Phase 1M regression command instead of a giant recursive historical suite;
- a production-like Vercel preview smoke helper for representative public/auth/protected/static-root behavior and security/SEO headers;
- a no-side-effect local Vercel promotion/rollback rehearsal that restores exact legacy configuration bytes;
- a cutover evidence ledger that separately tracks regression, preview, SEO/PWA/integration, native hard-exit, explicit approval, production verification and retirement;
- a blocked legacy-retirement manifest so Vite/Capacitor removal cannot occur before explicit cutover approval plus stable production verification.

No Brain formulas, Firebase schema/rules/Functions behavior, product UI/routes, billing/ads/consent semantics, dependency versions, `package-lock.json`, `app.config.ts`, `eas.json` or active production `vercel.json` are changed by this Phase 1M pre-cutover implementation.

## Phase 1A closure state

See `PHASE-1A-CLOSURE.md` for the seven-item ledger and evidence provenance.

- Immutable legacy archive: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- Legacy archive SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- Verified route contract: 45 routes = 29 indexable public + 5 public utility/noindex + 11 protected/noindex
- Frozen Brain/domain scenario contracts: 31
- Canonical legacy Brain tree fingerprint: `8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f`
- Public/static visual references: 6 valid PNGs spanning 390, 430, 768 and 1440 widths
- Runtime screenshots: item 4 explicitly waived by the user on 2026-09-05; missing authenticated/mobile captures are not represented as passed

## Phase 1B acceptance

See `PHASE-1B-FOUNDATION.md` for the controlling nine-item ledger.

Phase 1B is accepted. Expo SDK 57, TypeScript, Expo Router/Metro/static output, `expo-dev-client`/CNG, app variants/config, Node/npm/lockfile policy, Expo validation scripts and platform dependency boundaries are established. Native ownership transfer is accepted under the explicit 2026-09-07 backup-recovery exception in `evidence/phase1b/native-ownership-backup-exception.json`; future sessions must not reopen the prior Git recovery exercise without direct contradictory evidence.

React/Vite and Capacitor are **not** globally retired. Production retirement remains a later Phase 1M cutover decision.

## Phase 1C acceptance — 2026-09-07

Phase 1C is accepted. Workflow 1 `npm run migration:phase1c:validate` passed:

- Phase 1C source validation — PASS;
- 31 canonical named Brain scenarios verified;
- focused Brain/domain/runtime/architecture suite — **56/56 test files, 404/404 tests passed**;
- `tsc --noEmit` — PASS.

Canonical Brain/domain ownership remains `src/core/engine/**` and `src/domain/**`. No Brain formula drift was approved or detected. See `PHASE-1C-BRAIN-DOMAIN.md`.

2026-09-08 forward audit: the Phase 1C source validator and the earlier Brain/runtime compatibility guard now scope their provider/UI-neutrality scans to `src/runtime/brain/**`, `src/runtime/domain/**` and `src/runtime/state/**`. Later approved runtime namespaces such as Phase 1H auth/session remain validated by their own phase guards instead of creating false Phase 1C failures.

## Phase 1D acceptance — 2026-09-07

Phase 1D is accepted. The `fitmacros-p1d` candidate subsequently passed Workflow 1 `npm run migration:phase1d:validate`:

- data/Firebase/environment source validation — PASS;
- platform service adapter validation — PASS;
- focused tests — **8/8 files, 30/30 tests passed**;
- `tsc --noEmit` — PASS.

Accepted Phase 1D architecture remains:

- provider-neutral auth/data contracts under `src/platform/auth/**` and `src/data/contracts/**`;
- Firebase JS web delegation through current behavior owners;
- browser-free fail-closed native compile shells until native provider activation is intentionally implemented;
- stable Functions/server-owned mutation contracts;
- explicit client-safe `VITE_*` → `EXPO_PUBLIC_*` mapping with Functions/server-only environment separation.

2026-09-08 corrective hardening: the real Expo static-render gate proved that this mapping had not yet been consumed by every migrated runtime/provider owner. `readClientEnvironment()` is now the active dual-runtime boundary, existing client-safe values are mirrored under their Expo aliases, and source validation prevents direct Vite environment access from leaking back into migrated code. The Phase 1D source gate and isolated no-Vite fallback smoke pass; dependency-backed Expo export is pending the next Workflow 1 rerun.

No Firestore schema/rules/index, Firebase Functions behavior, Brain, billing or product feature behavior changed in Phase 1D. See `PHASE-1D-DATA-FIREBASE.md`.

## Phase 1E user sequencing acceptance — 2026-09-07

The Phase 1E implementation covers the master-plan design-system/UI-primitive boundary without migrating production feature screens. The user explicitly accepted this implementation for sequencing on 2026-09-07 so Phase 1F could proceed:

- `src/design/**` adds typed light/dark/accent/macro colors plus typography, spacing, radii, control sizing, shadow intent, motion and breakpoint tokens migrated from the approved legacy CSS roles;
- `FitmacrosThemeProvider` and `createFitmacrosTheme` provide a universal typed theme model while the legacy production CSS remains intact;
- `src/components/primitives/**` adds universal Pressable, Text, Button, Card, Input, Select/picker, Feedback, LoadingIndicator, Icon, Badge, Row, Section, Toast and Overlay interfaces behind one public barrel;
- `Select.web.tsx` preserves real browser `<select>` semantics while native/universal selection uses React Native presentation;
- `ComposerContent` is shared while `ComposerShell.web.tsx` and `ComposerShell.native.tsx` own platform presentation; legacy `BottomComposer` remains untouched and native gesture hardening stays Phase 2;
- accessibility defaults include pressable role/state, minimum touch-target hit slop, field labels/hints/state, live-region feedback and modal semantics;
- `scripts/validate-phase1e-design-system.mjs` and `migration:phase1e:*` scripts enforce token ownership, primitive coverage, platform import separation and the composer split.

No production route or feature screen consumes the new primitives yet. That is intentional: Phase 1E establishes reusable infrastructure; Phase 1F and later feature phases remain separate.

### Phase 1E validation evidence and deferred formal gate

AI environment:

- `node scripts/validate-phase1e-design-system.mjs` — **PASS**;
- TypeScript syntax transpile of all 29 new Phase 1E `.ts`/`.tsx` files using the available global compiler — **PASS**;
- clean `npm ci` could not complete within the execution window; therefore Vitest, repository `tsc --noEmit` and Expo dependency-backed checks are **not claimed** in this environment.

The formal Workflow 1 validation is still required and must not be represented as already passed:

```text
npm run migration:phase1e:validate
```

See `PHASE-1E-DESIGN-SYSTEM.md` for the seven-item ledger.


## Phase 1G user sequencing acceptance + Phase 1H candidate — 2026-09-07

The user explicitly accepted the delivered Phase 1G public website/SEO/PWA implementation for migration sequencing and authorized Phase 1H. `npm run migration:phase1g:validate` remains a deferred formal gate and must still be run/recorded; it is not represented as passed.

The Phase 1H candidate now:

- preserves current web Google, Facebook and email magic-link behavior by routing `authStore` through `AuthService.web` while reusing the existing Firebase JS Auth implementation;
- adds one provider-neutral app session/onboarding/route-gate model under `src/runtime/auth/**` with web/native providers;
- migrates Expo `/login` through a universal auth surface, reusing the exact current web `LoginScreen` and using React Native primitives for the native compile-safe surface;
- protects `(auth)`, `(onboarding)` and `(protected)` route groups with one deterministic session boundary while leaving onboarding/protected feature UI for Phase 1I;
- preserves the current text-free branded startup loader while adding a non-visible accessibility label;
- restores the authenticated public-chrome `Open app` vs guest `Sign In` behavior without directly coupling public chrome to the legacy auth store;
- keeps `AuthService.native` fail-closed/pending with no RNFirebase provider activation, native Google/Apple, or auth deep-link completion claimed before Phase 2.

AI/source `npm run migration:phase1h:source:validate` passes. The dependency-backed formal command is `npm run migration:phase1h:validate`; it intentionally settles deferred Phase 1E/1F/1G gates first. See `PHASE-1H-AUTH-SESSION.md`.

## Phase 1H sequencing acceptance + Phase 1I candidate — 2026-09-07

The user explicitly accepted the delivered Phase 1H authentication/session implementation for migration sequencing and authorized Phase 1I. `npm run migration:phase1h:validate` remains deferred and must still be run/recorded; no Phase 1H dependency-backed pass is claimed.

The Phase 1I candidate now:

- migrates all 14 authenticated onboarding/protected Expo route entries from Phase 1F placeholders to one universal protected-feature boundary;
- keeps one persistent `.web` authenticated runtime mounted at the `(protected)` and `(onboarding)` layout level so sibling route changes do not repeatedly rerun app bootstrap/warmup;
- reuses the exact current `AuthenticatedShell`/`AppShell` and existing feature owners for web parity rather than translating or redesigning protected screens during Phase 1;
- preserves onboarding/profile handoff through the live profile-store snapshot so onboarding completion updates the shared Phase 1H session gate;
- preserves Today/daily logging, History, Quick Log, Meals/templates/auto-log, Insights/Projection, Premium/Paddle UI, Notifications/More/account lifecycle, assisted-entry/scanner web behavior, Admin and Wiki through their current tested owners;
- reuses the verified canonical tab/path and authenticated More-context mapping instead of inventing `/more`;
- supplies browser-free React Native route surfaces for all Phase 1I route entries without importing the legacy web runtime, Firebase JS, Capacitor or browser globals;
- deliberately does not claim native feature parity or actual iOS/Android compile/launch success from source inspection.

AI/source `npm run migration:phase1i:source:validate` passes. The dependency-backed formal command is `npm run migration:phase1i:validate`; it intentionally settles deferred Phase 1E/1F/1G/1H gates before Phase 1I tests/typecheck/web export/CNG validation. Actual iOS/Android compile/launch evidence remains additionally required by the Phase 1 feature/native gate. See `PHASE-1I-PROTECTED-FEATURES.md`.

## 2026-09-08 validation checkpoint — harness failures are not product blockers

Latest dependency-backed evidence on the recalibrated repository:

- Phase 1C–1J source validators all printed PASS before the old nested npm parent stopped returning control. Those source results are accepted evidence; the shell hang is a harness defect, not a source-validation failure.
- Phase 1H focused validation now passes 9/9 files and 71/71 tests.
- Phase 1I executed 57 tests successfully; four suites failed before executing tests because two mocks lagged current adapter exports and two real-Firebase suites shared one single-fork process that attempted a second Firestore initialization. No product failure was demonstrated by those four setup errors.
- The harness now uses direct Node-owned linear orchestration. Phase 1I isolates the real-Firebase Onboarding and History suites into fresh Vitest processes and test-only Admin/Premium mocks expose the current adapter contracts.
- Do not rerun the old nested source chain. `npm run migration:phase1j:validate` now owns the complete non-recursive final gate and executes each substantive check once.

Phase 1K remains out of scope until the remaining unique Phase 1I/1J dependency-backed checks complete.

## Current production/reference architecture

Production web/PWA is Expo static output on Vercel. The current forward repository is the implementation source of truth for Expo/RN work. The separately frozen Vite/Capacitor rollback artifact is recovery/reference material only and must not be merged back into forward runtime ownership.

The current web feature visuals/behavior remain the parity reference during the remaining RN/RNW presentation migration, but their DOM/CSS implementation is not itself an architecture requirement. Preserve product behavior and visual intent while moving implementation to shared RN/RNW components.


## Existing groundwork mapped to the controlling PDF

| Historical internal checkpoint | Existing implementation | Correct master-plan relationship |
| --- | --- | --- |
| `1B.1` | Expo SDK/TypeScript/Router/dev-client/config foundation | Phase 1B groundwork |
| `1B.2` | standard `src/app` route groups/shells, legacy app under `src/legacy-app` | early Phase 1F groundwork + Phase 1B router-root configuration |
| `1B.3` | Expo static-web/PWA/SEO source/export infrastructure | early Phase 1G groundwork + Phase 1B static-output configuration |
| `1B.4` | platform service/data adapter boundaries | early Phase 1D groundwork + Phase 1B item 9 boundary work |
| `1B.5` | Brain/domain/runtime compatibility and parity | substantial Phase 1C groundwork |
| `1B.6` | deterministic cross-foundation integration gate | internal validation checkpoint only |

Presence of later groundwork does not automatically accept later phases. Phase 1E through Phase 1I are explicit user-approved sequencing exceptions: their implementations are accepted for progression while deferred formal/dependency-backed/native evidence must still be recorded when run. Phase 1J is now the active implementation candidate and is not formally accepted until its dependency-backed gate passes or the user explicitly gives another acceptance exception.

## External/native evidence not claimed

- no current Xcode compilation
- no current Android/Gradle compilation
- no simulator/physical-device validation
- no EAS Build/Submit/Update evidence
- no production native provider validation
- no formal visual-parity claim for Phase 1G public pages until the dependency-backed static build plus later preview/regression evidence is run

## Phase 1F sequencing acceptance — 2026-09-07

The delivered Phase 1F repository implemented the controlling route architecture. After the user reviewed that delivery and explicitly requested Phase 1G, Phase 1F is accepted for sequencing while its formal dependency-backed validation remains deferred:

- `src/navigation/routes/routeContract.ts` defines the universal typed path/indexing contract for 32 static runtime paths plus the `/articles/[slug]` dynamic route shape;
- the contract matches the verified legacy indexable public, utility/auth noindex, onboarding, canonical protected and authenticated runtime-context route sets;
- `/more` remains absent from the Expo route tree because the current repository does not verify it as a canonical runtime route;
- `src/navigation/routes/deepLinkIntent.ts` preserves platform-neutral canonical pathname intent for later iOS/Android universal-link/App-Link binding without activating provider-specific link mechanics;
- Expo route groups `(public)`, `(auth)`, `(onboarding)` and `(protected)` remain path-transparent; Phase 1G replaced public placeholders, Phase 1H migrated `/login` plus shared session gates, and Phase 1I now routes onboarding/protected entries through the approved universal feature boundary;
- dynamic articles continue exporting `generateStaticParams` from the verified 16-slug article registry;
- `src/app/+html.tsx` remains the global web-head owner and still does not unconditionally initialize AdSense or analytics; Phase 1J starts consent/provider runtimes through explicit `.web` adapters/bootstrap ownership instead;
- platform route shells remain split through `.web.tsx` / `.native.tsx`, with native safe-area ownership and web PWA bootstrap isolated from native.

### Current Phase 1F validation evidence

AI environment:

- `npm run migration:phase1f:source:validate` — **PASS**;
- Phase 1F source validator verified **32 static runtime paths + 16 static article slugs**;
- existing `npm run expo:routing:validate`, chained by the Phase 1F source command — **PASS**.

Formal Workflow 1 acceptance command:

```text
npm run migration:phase1f:validate
```

That command intentionally runs the deferred Phase 1E gate first, then the Phase 1F source/test/type/static-export checks. It remains required evidence even though the user authorized Phase 1G sequencing; no passing Phase 1F formal result is fabricated.

## Phase 1G implementation candidate — 2026-09-07

The current repository implements the eight controlling Phase 1G public website/SEO/PWA requirements while keeping React/Vite production ownership unchanged:

- all **17 static routes** inside `src/app/(public)/**` now render through `src/features/public/universal/PublicRouteScreen` instead of `RoutePlaceholder`;
- the **16 verified article slugs** remain registry-owned and are statically generated through `generateStaticParams`;
- the web public renderer reuses current fitmacros public content/layout owners and approved CSS roles rather than redesigning public pages;
- `RouteSeo.web.tsx` continues to preserve current title/description/robots/canonical/social metadata from the verified route metadata contract;
- public article published/updated dates and source/methodology content remain visible in static content, preserving last-modified intent at the content layer;
- `/ads.txt`, `/robots.txt`, `/sitemap.xml`, manifest, icons, offline shell and service worker remain stable `public/` root owners;
- `vercel.expo-preview.json` preserves the current X-Robots/security-header baseline and Firebase auth-helper rewrite while `vercel.json` remains production-owned by the legacy site;
- the service worker retains build stamping, provider/network-only exclusions, bounded runtime caching, content-type protection, Expo `/_expo/static/` handling, update signaling and controlled offline navigation fallback;
- `scripts/validate-phase1g-public-web.mjs` validates the source contract and, after a real Expo export, verifies meaningful public/article content is present in static HTML before hydration.

Phase 1G deliberately did **not** pull later integration phases forward. Phase 1H migrated `/login` and auth-aware public-header/session behavior. Phase 1J now restores the existing provider-backed Contact form in Expo web and isolates Turnstile, GA4, AdSense, Paddle and Sentry behind explicit web-provider boundaries while preserving existing consent, entitlement, ADS and backend contracts. The legacy production integration implementations remain the executable reference until the final cutover gate.

### Current Phase 1G validation evidence

AI environment:

- `node scripts/validate-phase1g-public-web.mjs --source-only` — **PASS: 17 static public routes + 16 article slugs**;
- `npm run migration:phase1f:source:validate` — **PASS** after evolving the earlier validator to allow the approved later public presentation;
- `npm run expo:routing:validate` — **PASS**;
- `npm run expo:web:source:validate` — **PASS**;
- `npm run expo:integration:source:validate` — **PASS**;
- Phase 1G TypeScript syntax transpile — **PASS**;
- changed/new JavaScript validator/content syntax checks — **PASS**.

The AI environment does not contain a complete `node_modules` tree, so Vitest, repository `tsc --noEmit`, the actual Expo static export, exported meaningful-HTML validation and full PWA dependency-backed checks are not claimed here.

Formal Workflow 1 command:

```text
npm run migration:phase1g:validate
```

This one command intentionally settles the deferred Phase 1E gate, the deferred Phase 1F gate, then the Phase 1G public/test/type/static-export/PWA gate.

See `PHASE-1G-PUBLIC-WEB.md` for the complete eight-item ledger and boundary details.

## Phase 1J implementation candidate — 2026-09-07

The current repository implements all six controlling Phase 1J web-only integration requirements. See `PHASE-1J-WEB-INTEGRATIONS.md` for the detailed ledger.

- Paddle checkout/portal remains web-only behind `BillingService.web`; Premium/Profile web consumers no longer import the Paddle provider owner directly.
- AdSense runtime methods are reached through `AdsService.web`, with explicit `AdPlacement.web`/native no-op separation while existing ADS, consent and Premium gates remain authoritative.
- Cloudflare Turnstile is isolated behind a web bot-protection service; Expo `/contact` now renders the current Contact form and retains the existing Functions submission/security contract.
- GA4 initialization is explicit/idempotent through `AnalyticsService.web` and still follows shared event definitions plus consent. `+html.tsx` does not bypass consent with unconditional provider scripts.
- Browser Sentry is isolated behind `ObservabilityService.web`; shared transport publishes through a provider-neutral configured sink and uses the same runtime environment/version identity.
- `webIntegrationRuntime.web.ts` is the single migration-side browser-provider composition owner used by both Expo web bootstrap and the still-live Vite bootstrap. Universal/native paths are guarded against Paddle/AdSense/GA/Turnstile/Sentry browser leakage.

AI source validation passes after the avatar/dependency and client-environment corrections; the home dependency-backed chain must still rerun from the corrected Phase 1F Expo export onward before Phase 1J can be formally accepted.

## Deferred validation harness correction — 2026-09-07

The home validation rerun now establishes two facts in order:

- `npm run migration:phase1e:validate` passes completely, including strict `tsc --noEmit`; the earlier 60 TypeScript errors were corrected without behavior changes.
- the chained `npm run migration:phase1j:validate` then reaches `migration:phase1f:test` and stops because the repository Vitest include patterns only recognized `.test.js/.jsx`, while Phase 1F introduced focused `.test.ts` files. This is a test-discovery configuration defect, not a route-contract test failure.

The corrective repository expands canonical Vitest discovery to `.test.{js,jsx,ts,tsx}` under both `src/` and `tests/` and adds a Phase 1F source-validator guard for that contract. Phase 1F–1J formal validation still requires a fresh dependency-backed rerun; no later gate is rewritten as passed from this harness failure.

## Next authorized work

Complete only the Phase 1L evidence that requires a native-capable milestone environment. Do not replay accepted Phase 1E–1K validation. The repository-side Phase 1L implementation owns a small source/evidence guard; native Doctor, Xcode/Gradle development compilation and representative `/today` launch are explicit evidence actions.

Do **not** begin Phase 1M automatically. Phase 1M starts only after Phase 1L is accepted or the user explicitly authorizes another sequencing exception. No Firebase deploy, production Vercel cutover, generated-native-root commit, EAS release, or native provider activation is part of the Phase 1L repository implementation.
