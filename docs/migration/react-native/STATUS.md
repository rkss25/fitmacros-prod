# fitmacros React Native migration status

Last updated: 2026-09-08

## Current controlling master-plan phase

**Phase 1J — Web-only integrations inside the universal repo: implementation candidate complete. Phase 1C through Phase 1J source ownership has been re-audited against the controlling master plan and the current aggregate source gate passes. Phase 1E remains formally dependency-backed validated. Phase 1F source validation, focused tests and TypeScript pass, and the real Expo static exporter now bundles successfully, emits `dist/`, generates 100 static routes and stamps the service worker. The current formal blocker is narrower: `/login` plus the 11 canonical protected routes were exported without their required robots directives because route SEO was mounted behind `AuthRouteBoundary`, whose restoring state returns a loading shell during static render. The current candidate moves auth/protected/onboarding SEO ownership above the runtime auth gate and strengthens Phase 1F/1H/1I guards. The narrow next gate is `npm run expo:web:build`; only after that passes should `npm run migration:phase1j:validate` run. Phase 1G through Phase 1J formal validation remains pending. Stop before Phase 1K.**

Phase 1A is closed with runtime screenshot item 4 explicitly waived rather than reported as passed. Phase 1B is accepted under the recorded backup-recovery exception for CNG native ownership. Phase 1C and Phase 1D are accepted under their recorded Workflow 1 gates. On 2026-09-07 the user explicitly accepted Phase 1E, Phase 1F, Phase 1G, Phase 1H and Phase 1I for migration sequencing while retaining their deferred formal/dependency-backed/native evidence as recorded. The user then authorized Phase 1J as the final implementation phase for this session. These sequencing acceptances must never be rewritten as dependency-backed passes.

Initial implementation source for Phase 1J: `fitmacros-p1i.zip` full-repository handoff, SHA-256 `7ff8eeb8837a5fbfc722e83e6320316d86ef0f851bbdc0c9071c68c26080be89`.

The root legacy Capacitor `ios/` and `android/` directories remain absent from migration source. Expo Continuous Native Generation owns generated native roots through `app.config.ts` and config/plugins. This does not authorize native production cutover or claim Xcode/Gradle/device/EAS validation.

## Deferred validation progress and current Expo noindex blocker — 2026-09-08

The home validation sequence has advanced beyond the earlier TypeScript, Vitest-discovery, Vite avatar-query and public-folder copy blockers:

- `npm run migration:phase1e:validate` — **PASS end to end**, including 2/2 focused files / 8/8 tests, strict `tsc --noEmit`, public assets and Expo web source validation;
- Phase 1F source/routing validation — **PASS**;
- Phase 1F focused `.test.ts` files — **PASS: 2/2 files, 8/8 tests**;
- the subsequent repository `tsc --noEmit` gate — **PASS**;
- the corrected profile-avatar implementation uses the existing `/avatars/*.svg` public assets and no longer contains Vite-only `?url` imports;
- `react-native-reanimated` 4.5.1, `react-native-worklets` 0.10.1 and the scoped `xcode -> uuid` 11.1.1 override remain intact;
- the user's latest `npm run expo:web:build` passed content/SEO/web-source validation, passed the 110-icon recursive public-folder copyability probe, started Expo Router static rendering and bundled 2,345 modules.

The prior `public/food-icons/granola-bar.webp -> dist/food-icons/granola-bar.webp` ENOENT is therefore no longer the current blocker. The latest real build progressed beyond public copying and failed during Expo's Node/static-render pass with `Cannot read properties of undefined (reading 'VITE_APP_ENV')`.

Repository tracing confirmed the root cause: `src/runtime/config/clientEnvironment.ts` already declared the Phase 1D VITE→EXPO_PUBLIC mapping, but migrated runtime/provider consumers still read Vite `import.meta.env` directly. Expo static rendering does not provide that Vite object, so `runtimeConfig.js` received `undefined` and dereferenced `VITE_APP_ENV`. The same root-cause family also covered Paddle, Turnstile, AdSense/QA, resilient-read development logging, Firebase test-mode detection, PWA production detection, RevenueCat config and the admin Paddle-health check.

The current candidate activates one shared dual-runtime environment boundary. Existing Vite keys remain for the live legacy application; matching client-safe `EXPO_PUBLIC_*` aliases are present for Expo; server-only Functions values remain excluded. Source validation now rejects direct `import.meta` environment access outside the shared boundary and verifies Vite/Expo alias parity without exposing values. An isolated Node smoke simulating an Expo environment with no Vite `import.meta.env` successfully resolves the mapped app/Firebase/Paddle/Turnstile values and production metadata.

A forward-compatibility audit also previously corrected the Phase 1C validator so it scans only Phase 1C-owned Brain/domain/state runtime files rather than rejecting legitimate later auth/session runtime orchestration. No Brain/domain source or behavior changed.

The subsequent real StackBlitz `npm run expo:web:build` proves the environment fix worked: Expo completed the Node/static bundle, completed the web bundle, generated 100 static routes, wrote `dist/`, and stamped the service worker. The post-export validator then failed only 12 crawler-protection assertions: `/login` was missing `noindex, follow`, while `/today`, `/history`, `/quick-log`, `/insights`, `/profile`, `/premium`, `/notifications`, `/projection-simulator`, `/meals`, `/admin` and `/wiki` were missing `noindex, nofollow, noarchive` in their exported HTML. A subsequent `npm run migration:phase1j:validate` progressed through the formally passing Phase 1E gate, Phase 1F source/routing checks, 8/8 Phase 1F focused tests and TypeScript, then stopped at the same Phase 1F post-export noindex assertions; it was not hung.

Repository tracing confirmed that route metadata itself and the route manifest directives were correct. The defect was placement: `/login` SEO lived inside `AuthLoginScreen.web.tsx` and protected SEO lived inside `AuthenticatedFeatureRuntime.web.tsx`, both behind `AuthRouteBoundary`. During static rendering the session is intentionally `restoring`, so the boundary returns the loading shell before those child SEO components can render. The current candidate makes route-group layouts the static-safe SEO owners: auth `/login`, onboarding fallback noindex, and protected path-aware metadata render before the auth gate; gated feature runtimes no longer duplicate route metadata. Phase 1F/1H/1I source validators now enforce this ordering.

Formal Phase 1F through Phase 1J validation remains pending a dependency-backed rerun. The next command is the narrow blocker check `npm run expo:web:build`. Only after that passes should the full `npm run migration:phase1j:validate` chain run. Phase 1G–1J are not inferred as passed before those gates complete. Actual iOS/Android compile/launch evidence remains separate where the master plan requires it.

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

## Current production/reference architecture

**React + Vite remains the live production/reference web/PWA architecture until explicit Phase 1M cutover approval.**

- `src/main.jsx` continues booting `src/legacy-app/App.jsx`.
- current feature behavior remains under existing legacy/reference owners.
- `src/styles/tokens.css`, `src/styles/globals.css` and `src/components/ui/**` remain the executable visual/component reference during the dual-runtime migration.
- `vite.config.js`, `index.html`, `vercel.json`, current prerender/SEO scripts and `npm run build` remain the production web/PWA path.
- `capacitor.config.json` and Capacitor dependencies remain preserved until later retirement/cutover; absence of committed native roots does not mean Capacitor is globally retired.
- `src/app/**` remains the Expo Router universal tree. The `(public)` group renders the Phase 1G migrated public website/article surfaces; `(auth)` renders the Phase 1H login surface; `(onboarding)` and `(protected)` now enter the Phase 1I universal feature boundary. Web layouts keep one persistent current authenticated runtime; native route entries remain browser-free React Native compile surfaces pending actual native build evidence.
- `src/platform/**`, `src/data/**`, `src/runtime/**`, `src/design/**` and `src/components/primitives/**` are migration-side shared architecture and must be preserved.
- generated Expo native `ios/` and `android/` are CNG outputs, not repository source of truth.

No Vercel production cutover, Firebase deployment, EAS release or native application cutover was performed by Phase 1E through Phase 1J. Phase 1I reuses the current web feature/runtime owners behind an Expo web-only bridge; Phase 1J moves browser-provider composition behind explicit `.web` boundaries. Neither retires the React/Vite production/reference application.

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

Do **not** begin Phase 1K in this session. The user requested Phase 1J as the final implementation phase here. First rerun only the corrected blocker:

```text
npm run expo:web:build
```

Only after that passes, run:

```text
npm run migration:phase1j:validate
```

The full command intentionally settles the deferred Phase 1E → 1F → 1G → 1H → 1I dependency-backed chain before Phase 1J focused tests/typecheck/Expo web export/PWA validation. Actual iOS/Android compile/launch evidence remains separate where required by the broader Phase 1 native gate. After validation, prepare the requested continuation handoff for a new session. No Firebase deploy, generated-native-root commit, EAS release or production Vercel ownership change is required for the Phase 1J candidate.
