# fitmacros universal React Native migration master plan

Status: approved architecture; Phase 1B foundation work through 1B.6 is accepted from dependency-backed integration evidence. Phase 1C is the next authorized checkpoint; product feature migration has not started.

Controlling high-level source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`.

Operational rule: this file translates the approved architecture into repository-readable instructions. It does not replace the requirement to inspect the latest code before implementing a migration step.

## 1. Migration objective

Migrate fitmacros from the current React + Vite + Capacitor client architecture to one primary universal application repository built on Expo + React Native + React Native Web while preserving the current product contract.

The migration is intended to improve native iOS/Android rendering and interaction quality without creating separate product implementations or redesigning product behavior.

The migration is successful only when:

- Web and PWA remain first-class production targets.
- iOS and Android render the core application with native React Native views rather than a WebView.
- the same Brain/domain/data contracts serve all supported platforms.
- Firebase accounts and data remain compatible.
- web billing, native billing, ads, consent, analytics, SEO, PWA, authentication, and production deployment contracts remain deliberate and testable.
- the current React/Vite/Capacitor client is retired only after explicit parity and rollback gates pass.

## 2. Why the architecture is changing

The current Capacitor approach packages the React/Vite web application into native WebViews. fitmacros has accumulated browser/WebView-specific behavior for keyboard, viewport, overlay, and sheet handling. The approved migration keeps JavaScript/TypeScript business logic sharing while replacing the core mobile rendering layer with React Native.

The migration must preserve product intent rather than port obsolete WebView workarounds line-by-line. For example, the existing `BottomComposer` coordinates DOM focus, browser viewport changes, pointer events, CSS transforms, and Capacitor keyboard state. The React Native version must preserve the composer interaction contract using native keyboard/safe-area/gesture primitives instead of reproducing those DOM mechanisms.

## 3. Locked target architecture

### Universal application

- Expo
- React Native
- TypeScript for all new application/platform/UI code
- Expo Router
- React Native Web
- Metro through Expo
- npm with committed `package-lock.json`
- Node 22 LTS on an Expo-compatible patch

### Supported targets

- Web
- installable PWA
- iOS using native React Native rendering
- Android using native React Native rendering

### Deployment direction

- Web/PWA: Vercel
- Native build/distribution: Expo EAS
- iOS: App Store / TestFlight
- Android: Google Play

### Repository direction

There is one primary fitmacros application repository and one authoritative product codebase. Platform specialization is allowed through narrow files/adapters such as:

- `.web.ts` / `.web.tsx`
- `.native.ts` / `.native.tsx`
- `.ios.ts` / `.ios.tsx`
- `.android.ts` / `.android.tsx`

Platform specialization must not duplicate Brain/domain rules or scatter provider decisions throughout screens.

## 4. Current production architecture remains active during migration

Until explicit cutover approval:

- React/Vite remains the production web/PWA implementation.
- Capacitor remains the committed iOS/Android wrapper/runtime.
- `fitmacros.app` is not switched to Expo output.
- `ios/` and `android/` are not deleted.
- Vite/build scripts are not deleted.
- current UI/components/screens remain the visual and behavioral reference.
- Firebase and Functions contracts must stay backward compatible with the still-live production client.

The current application is both the live implementation and the executable parity reference.

## 5. Verified baseline at Phase 1A

The current repository was inspected directly for this checkpoint.

### Client/runtime versions

The committed lockfile, not package.json ranges, is the exact dependency resolution authority for this baseline:

| Area | Verified current baseline |
| --- | --- |
| React | 19.2.7 resolved in `package-lock.json`; package range `^19.2.4` |
| React DOM | 19.2.7 resolved; package range `^19.2.4` |
| Vite | 6.4.3 resolved; package range `^6.3.5` |
| Zustand | 5.0.14 resolved; package range `^5.0.11` |
| Firebase JS SDK | 12.13.0 |
| Recharts | 3.9.2 resolved; package range `^3.8.1` |
| Capacitor core/iOS/Android | 8.4.1 |
| Capacitor Firebase Authentication | 8.3.0 |
| Capacitor Keyboard | 8.0.5 |
| RevenueCat Capacitor | 13.2.2 resolved; package range `^13.2.1` |
| ZXing browser | 0.1.5 |
| Node contract | `.nvmrc` = 22; root `engines.node >=22`; Functions `engines.node = 22` |
| npm contract | `npm@10.9.2` |

This differs slightly from the package versions recorded in the approved PDF because the latest repository lockfile contains newer compatible patch resolutions. Future migration work must use the latest repository as source of truth and re-run Expo compatibility checks before adding Expo dependencies.

### Repository scale

- 526 `src/**/*.js` files, about 87,747 lines.
- 288 `src/**/*.jsx` files, about 44,250 lines.
- 127 `src/**/*.css` files, about 18,594 lines.
- 117 Brain/core engine JS/JSX files, about 27,046 lines.
- 245 source test/spec files under `src/`.
- 267 repository test/spec files when Functions and root tests are included.

### Current ownership

- `src/core/engine/`: canonical Brain/intelligence/calculation layer.
- `src/domain/`: platform-neutral domain rules.
- `src/stores/`: Zustand state and orchestration.
- `src/lib/firebase/`: Firebase client repositories/auth/session/write policy.
- `src/lib/billing/`: current web/native billing runtime split.
- `src/lib/ads/`, `src/components/ads/`: web AdSense runtime/placement gates.
- `src/lib/consent/`, `src/components/consent/`: consent semantics and UI.
- `src/lib/observability/`: analytics/telemetry/error reporting.
- `src/lib/pwa/`, `public/sw.js`, `public/manifest.webmanifest`: PWA runtime/install/update behavior.
- `src/lib/native/`, `ios/`, `android/`, `capacitor.config.json`: current Capacitor/native bridge.
- `src/components/`: shared UI/layout/system/premium/consent/ads primitives.
- `src/features/`: route/feature composition.
- `src/legacy-app/`: current React/Vite application orchestration, route manifest, and current navigation state during the mixed migration window.
- `src/app/`: Expo Router universal route tree from Phase 1B.2 onward; routing-only placeholders until feature migration.
- `functions/`: separate Firebase Functions project for server-owned behavior.
- `scripts/`: repository validators/build/release/deployment/package helpers.

## 6. Target repository ownership

The migration should preserve the broad ownership model while introducing Expo Router, TypeScript, and platform adapters.

```text
fitmacros/
├── src/
│   ├── app/                       # Expo Router route tree after foundation
│   ├── core/engine/               # canonical Brain
│   ├── domain/                    # platform-neutral product rules
│   ├── stores/                    # Zustand + orchestration
│   ├── data/
│   │   ├── contracts/             # repository/service interfaces
│   │   └── firebase/              # .web/.native provider implementations
│   ├── platform/
│   │   ├── analytics/
│   │   ├── ads/
│   │   ├── auth/
│   │   ├── billing/
│   │   ├── camera/
│   │   ├── haptics/
│   │   ├── notifications/
│   │   ├── storage/
│   │   └── links/
│   ├── components/                # universal UI primitives
│   ├── features/                  # feature composition/view models
│   ├── design/                    # design tokens
│   └── tests/
├── functions/                     # existing Firebase Functions project
├── public/                        # stable web-root assets
├── scripts/                       # validators/release/package helpers
├── docs/
│   └── migration/react-native/
├── app.config.ts                  # future Expo config source of truth
├── eas.json                       # future EAS profiles
├── package.json
├── package-lock.json
├── firebase.json
├── firestore.rules
├── firebase.indexes.json
└── vercel.json
```

This is a target shape, not Phase 1A implementation. Phase 1A must not create the Expo app/config or move current source into this structure.

## 7. Platform boundary rules

- Universal components are default when behavior/rendering is genuinely shared.
- Web-only semantic HTML, AdSense, Paddle, browser-only providers, and web charting may use `.web` components/adapters.
- iOS/Android share `.native` implementations where appropriate.
- `.ios` and `.android` files are reserved for real platform differences.
- Screens import shared service/repository contracts, not provider SDKs directly.
- Do not scatter `Platform.OS` checks through feature/business logic.
- Do not duplicate Firestore paths or schema semantics between web/native providers.
- Do not duplicate BMR/TDEE/macros/guidance/projection logic per platform.

## 8. Web and React Native Web strategy

React Native Web is the default shared renderer for the universal application, but it is not a requirement to force every browser concern through RNW.

Web-specific React DOM is allowed where it protects quality or browser contracts, including:

- semantic public content/SEO surfaces
- AdSense script/DOM ownership
- Paddle checkout/portal integration
- Cloudflare Turnstile
- browser-only accessibility/HTML requirements
- Recharts during web parity if that is the safest path

The web target must preserve the existing canonical route structure and current responsive product behavior.

## 9. PWA strategy

PWA remains an explicit supported product after migration.

Preserve and revalidate:

- `public/manifest.webmanifest` intent
- installability
- icons/theme/start URL/standalone behavior
- deliberate service-worker registration
- build-stamped cache behavior
- network-only handling for Firebase/Auth/backend/billing/ads/analytics paths that must not be served stale
- cache trimming/content-type safety
- explicit update activation
- controlled offline fallback
- stale-build recovery without reload loops

Native offline behavior is separate and must not be inferred from the PWA service worker.

## 10. Web SEO strategy

The current route manifest and Vercel static/prerender architecture are the behavioral reference.

The universal web implementation must preserve:

- `fitmacros.app` canonical origin
- current public canonical paths
- real static HTML for indexable public pages
- current titles/descriptions/canonical/robots/social metadata intent
- current noindex policy for auth/protected/utility routes
- article static generation and discoverability
- sitemap/robots integrity
- Vercel X-Robots headers and security headers
- Firebase auth helper rewrite behavior
- stable root assets including `/ads.txt`

Initial Expo web direction: static export, not request-time server rendering.

## 11. Firebase preservation strategy

Firebase remains the backend platform. The migration does not redesign user identity or data ownership.

### Shared contract

- Existing Firebase Auth UIDs remain unchanged.
- Existing Firestore documents and document paths remain semantically compatible.
- Firestore rules remain authoritative.
- Functions remain the owner of privileged/server-side mutations and webhooks.
- Storage rules/objects remain compatible.
- Backward compatibility is mandatory while the React/Vite production client is live.

### Planned client split

- Web/PWA: Firebase JS SDK.
- iOS/Android: React Native Firebase where required for first-class native behavior.
- Shared repository/service interfaces sit above provider implementations.

No native provider may bypass Firestore rules or server ownership.

## 12. Brain and business-logic strategy

The Brain is canonical product logic, not UI code.

Preserve:

- `src/core/engine/**`
- `src/domain/**`
- architecture boundary tests under `src/lib/architecture/**`
- deterministic scenario suite under `src/core/engine/scenarios/**`
- target provenance, coaching-window behavior, observed-TDEE safeguards, durable memory, strategy lifecycle, guidance suppression, projection contracts, adherence/consistency semantics, and current calculation behavior

The current scenario catalog contains 31 named product scenarios and is a migration regression asset.

Migration rule:

- do not rewrite formulas while rewriting presentation architecture.
- existing JS may remain temporarily under TypeScript compatibility if that reduces algorithm risk.
- introduce typed public contracts around stable logic first.
- any Brain output drift is a migration blocker unless separately approved as a Brain behavior change.

## 13. State strategy

Zustand remains the current state-management model. Retain platform-neutral store/domain concepts.

During migration:

- browser-only persistence/history/storage assumptions move behind adapters.
- stores must not directly initialize web-only or native-only SDKs.
- cross-platform route/session/auth resolution must preserve current onboarding and startup semantics.

## 14. Billing architecture

Billing is provider-separated with one entitlement contract.

### Web/PWA

- Paddle remains the billing provider.
- Current `src/lib/firebase/paddleBilling.js` and related Functions/webhook behavior are the reference.

### Native

- RevenueCat React Native SDK replaces the current Capacitor RevenueCat plugin in Phase 2.
- Current product contract to preserve unless external provider configuration changes explicitly:
  - offering: `default`
  - entitlement: `premium`
  - monthly package: `$rc_monthly`
  - annual package: `$rc_annual`
  - product IDs: `fitmacros_premium_monthly`, `fitmacros_premium_annual`

### Shared entitlement

App-wide premium gating remains backed by `users/{uid}/entitlements/premium`. Purchase UI does not directly grant durable entitlement.

Paddle must never initialize in native bundles. RevenueCat native code must never initialize in the web bundle.

## 15. Analytics and observability architecture

Create shared event definitions and platform providers.

- Web retains current GA4/observability behavior under consent.
- Native analytics/crash providers are added behind adapters in later phases.
- release/environment naming must be consistent enough to correlate web/native versions.
- avoid duplicate event dispatch across providers.
- privacy-safe Brain telemetry remains downstream of decision logic.
- analytics/diagnostics must not alter Brain output.

## 16. Ads architecture

The current ADS program remains controlling; migration does not accelerate ad rollout.

- Web: AdSense only.
- Native: AdMob only when explicitly authorized in Phase 2.
- Shared concepts: placement eligibility, premium suppression, consent, QA/test mode, rollout policy.
- Provider rendering differs by platform.
- AdSense DOM/script must not appear in native views.
- AdMob SDK must not leak into web bundles.

Current repository state at Phase 1A keeps live AdSense disabled and public pages ad-free.

## 17. Consent architecture

Preserve product-level preference meanings and gating outcomes.

- Web currently stores consent state in scoped localStorage through `src/lib/consent/**`.
- Native may require different storage/CMP/permission mechanisms.
- analytics and advertising must remain gated until relevant consent/policy requirements are satisfied.
- native copy must describe actual native technology rather than copying browser cookie wording inaccurately.

## 18. Authentication architecture

Preserve the same Firebase accounts and UIDs.

Current implementation includes:

- web Google popup/redirect behavior
- web Facebook popup behavior
- Resend-backed Firebase email-link request/completion flow
- Capacitor native Google bridge that exchanges a native ID token into Firebase JS Auth
- onboarding/session routing and startup loader behavior

Target architecture:

- shared `AuthService`/session contract
- Firebase JS Auth web implementation
- React Native Firebase/native provider implementation for iOS/Android
- native deep-link/provider completion in Phase 2

Do not reintroduce duplicate/fake startup loaders or parallel account identity systems.

## 19. Native integration strategy

Use Expo-compatible native modules through narrow interfaces.

Planned default families from the approved architecture include:

- `react-native-gesture-handler`
- `react-native-reanimated`
- `react-native-keyboard-controller` plus native RN keyboard primitives
- `react-native-safe-area-context`
- `react-native-screens` through Expo Router
- `@react-native-async-storage/async-storage`
- `expo-secure-store`
- `expo-image`
- `expo-camera`
- `expo-haptics`
- `expo-notifications`
- Expo Router / `expo-linking`

Actual versions and package suitability must be verified at the exact installation checkpoint. Do not install prerelease or incompatible packages opportunistically.

## 20. Chart strategy

Charts are abstracted from Brain calculations.

- shared chart view models own series/domain/labels/target lines/colors/accessibility summaries/interaction intent.
- web may retain Recharts behind a `.web` renderer during Phase 1 if that best preserves parity.
- native chart rendering is selected only after a measured Phase 2 spike.
- do not embed Recharts inside a WebView for native core charts.

## 21. Deployment model

### During migration

- Production `fitmacros.app`: current React/Vite app on Vercel.
- Migration implementation: non-production preview/checkpoint workflow.
- Current Capacitor native projects remain available until explicit retirement.

### Target after Phase 1 cutover

- Web/PWA: Expo static web export on Vercel.
- Native: EAS development/preview/production profiles from the same repository.
- EAS Update is allowed only after explicit runtime-version/channel policy and only for native-runtime-compatible changes.

## 22. StackBlitz / GitHub / Vercel / EAS workflow

### Office

```text
latest approved full repo ZIP
→ AI implementation of one authorized subphase
→ one complete updated repo ZIP
→ StackBlitz/GitHub-backed workspace
→ web-compatible validation/review
→ GitHub
→ Vercel preview/production only when approved
```

Native-target code may be authored at the office, but native-device/build validation must be marked deferred unless actually performed.

### Home Mac

```text
latest approved checkpoint
→ local Mac
→ dependency install only when required
→ Expo doctor/config checks after Expo exists
→ iOS Simulator / physical iPhone
→ Android Emulator / physical Android
→ local/EAS build validation as required
→ one approved full-repo checkpoint
```

StackBlitz is not a native emulator. Native claims require native evidence.

## 23. Phased migration sequence

The approved high-level Phase 1 plan is executed through deliberately small checkpoints.

### Phase 1A — Migration control baseline

Documentation, inventory, source-of-truth protocol, parity ledger, risk register, validation model, and baseline verification only. No Expo installation or application migration.

### Phase 1B.1 — Expo universal foundation only

Implemented checkpoint scope:

- initialize compatible stable Expo foundation
- TypeScript baseline for new code
- Expo Router/Metro configuration
- development client/CNG foundations
- app identity/config placeholders backed by current product contract
- no feature migration

### Phase 1B.2 — Universal routing and platform shells

Implemented checkpoint scope: establish the standard `src/app/` Expo Router tree, public/auth/onboarding/protected route groups, canonical-path placeholders, and web/native shell boundaries without migrating product features. The live Vite orchestration is preserved under `src/legacy-app/`.

### Phase 1B.3 — Web/PWA/SEO foundation

Implemented checkpoint scope:

- set Expo web output to static while Vite remains the production build.
- add `src/app/+html.tsx` for global web/PWA head requirements without hardcoding route-specific canonicals.
- bridge Expo route metadata to the verified current SEO manifest through a web-only `Head` renderer; native head behavior remains a no-op.
- generate known article static parameters from the current 16-article registry.
- keep the existing manifest/service-worker/offline/root assets and extend the service worker to recognize Expo `/_expo/static/` assets while retaining legacy Vite `/assets/` support.
- register the service worker through a `.web.tsx` platform bootstrap while native remains isolated.
- add an Expo static export/build validator and a separate Vercel migration candidate config that preserves headers/CSP and Firebase auth helper routing without replacing production `vercel.json`.
- no public product UI/content, provider integration, or production deployment is migrated in this checkpoint.

Dependency-backed static export evidence is closed through the accepted Phase 1B.6 gate: Expo static export generated 100 route outputs and the generated web/PWA/SEO validator passed.

### Phase 1B.4 — Platform service adapters

Implemented checkpoint scope:

- establish shared adapter/status contracts under `src/platform/` and Firebase repository-set contracts under `src/data/`.
- keep current web behavior owned by the verified legacy modules; `.web.ts` adapters delegate rather than reimplement Firebase Auth/data, Paddle, GA4, AdSense, consent, and browser camera behavior.
- reserve native provider boundaries for React Native Firebase, RevenueCat React Native, AdMob, Expo Camera, AsyncStorage/SecureStore, Expo Haptics, and Expo Notifications without installing or initializing those deferred SDKs in this checkpoint.
- use the already-installed `expo-linking` dependency for the native link adapter.
- keep native providers explicitly unavailable when their dependency/integration phase has not been authorized; do not fall back to Capacitor or browser SDKs in native.
- do not wire feature screens, stores, Brain/domain consumers, or production startup into the adapters yet.

### Phase 1B.5 — Brain/domain/runtime compatibility

Implemented checkpoint scope:

- preserve `src/core/engine/**` as the canonical Brain implementation; no formula or recommendation redesign.
- add a typed universal runtime under `src/runtime/brain/**` that delegates only to the existing public Brain runtime boundary.
- add a platform-neutral runtime-state snapshot contract under `src/runtime/state/**` so future universal features can supply profile, target, log, range, weight, phase, memory, and strategy inputs without coupling Brain computation to Zustand/Firebase/browser/native providers.
- add `src/domain/indexPublic.js` plus `src/runtime/domain/domainRuntime.ts` as one public, tree-shakeable domain boundary that re-exports canonical rules rather than copying them.
- move the pure `buildSelectedCoreEngineOutput` orchestration out of the React/Zustand selector module and into the universal runtime while preserving the existing selector export and hook behavior.
- replace the remaining direct `window.localStorage` probe in domain template-usage helpers with a guarded `globalThis` capability probe so the module can load in non-browser JS runtimes without changing current web quota semantics.
- add source/runtime boundary guards and parity tests that compare the universal runtime to the canonical engine across the existing 31 named Brain scenarios.
- do not wire product screens/routes to the runtime yet and do not install native provider dependencies.

Dependency-backed scenario/runtime parity evidence is closed: the focused suite passed 45/45 and the full legacy suite passed 1347/1347 in the accepted Phase 1B.6 gate.

### Phase 1B.6 — Foundation integration gate

Implemented checkpoint scope:

- accept the corrected Phase 1B.5 runtime checkpoint from dependency-backed evidence: foundation/config/dependency checks pass, focused Brain/runtime suite passes 45/45, TypeScript passes, full Vitest passes 1347/1347, and the legacy Vite production build/29-route SEO prerender passes.
- add a deterministic public-asset integrity gate that verifies required PWA/SEO root assets and exact parity between the 110 canonical food-icon registry entries and `public/food-icons/*.webp`, preventing partial binary workspace imports from failing only after Expo export begins.
- add a Phase 1B.6 source integration guard that proves Expo routes are still placeholders, the legacy Vite entry remains active, production Vercel remains Vite-owned, the CNG ignore boundary remains intact, and no product feature/provider/runtime consumption has started through the route tree.
- add a composed dependency-backed integration command that reruns Phase 1B.1–1B.5 guards, Brain parity tests, TypeScript, Expo static web export, isolated clean CNG generation, legacy lint/tests, and the legacy production build.
- add an isolated native-prebuild validator that copies the project to a temporary workspace, excludes the committed Capacitor native projects, generates clean Expo iOS/Android projects there, verifies application identity, and proves the original native directories are unchanged.
- keep Expo Doctor separate from the deterministic composed gate because its config-schema and React Native Directory checks require external services; online-only failures must still be documented rather than silently ignored.
- do not compile Xcode/Gradle, run simulators/devices/EAS, install deferred native providers, migrate product features, or transfer production/native-project ownership in this checkpoint.

Acceptance evidence: **Phase 1B.6 passed on 2026-09-04.** The deterministic gate completed Expo web export/SEO validation, isolated CNG/prebuild, lint, 45/45 focused Brain/runtime tests, TypeScript, 1347/1347 full tests, and the legacy Vite build/29-route SEO prerender. Expo Doctor external-service failures are documented separately; the `.expo` warning was workspace state because canonical source already ignores and rejects `.expo`.

### Phase 1C+ — Feature-by-feature migration

Dependency order:

1. onboarding + profile fundamentals
2. Today/daily logging
3. History
4. Quick Log
5. Meals/templates + auto-log
6. Insights + Projection
7. Premium/billing UI
8. Notifications/More/settings/account lifecycle
9. assisted entry/scanner web behavior
10. Admin/Wiki/remaining protected utilities

Every migrated feature must preserve web parity and maintain native compilation viability before dependent work is treated as complete.

### Phase 2 — Native mobile completion and polish

Complete native navigation, keyboard, sheets/composers, gestures, lists, charts, camera, native auth/deep links, RevenueCat, notifications, native analytics/crashes, AdMob when approved, real-device QA, signing, EAS/store release.

Phase 2 is not a second rewrite. It completes native quality inside the same universal repository produced by Phase 1.

## 24. Parity requirements

Preserve unless an explicit separate product change is approved:

- product name and brand language
- current canonical route paths and route authorization intent
- public content and legal/support pages
- onboarding flow and saved profile/target semantics
- Today/History/Quick Log/Meals/Insights/Profile/More/Premium/Notifications/Projection/Admin/Wiki functionality
- `FoodEntryRow` data hierarchy/action behavior
- shared composer intent and dismissal/focus/scroll behavior
- shared forms/date controls/loaders/toasts
- charts' numerical meaning
- premium gating and entitlements
- auto-log semantics
- scanner provider/API/quota/save behavior
- current PWA behavior
- consent/analytics/ads gating
- Brain/domain outputs
- Firebase accounts/data/contracts
- current accessibility expectations

Platform-native interaction differences are allowed where they improve platform quality without changing product meaning.

## 25. Validation philosophy

- Never claim a check passed unless it ran.
- Preserve existing stable Vitest pure-logic tests during migration; do not convert test runners for aesthetics.
- Add React Native Testing Library/Jest for new universal/native components when the foundation exists.
- Add Playwright deliberately for web E2E/visual parity when the foundation exists.
- Use Maestro/manual device QA for high-level native flows in Phase 2.
- Keep Firestore emulator/rules tests authoritative before rules deployments.
- Keep Functions tests separate from frontend migration.
- No new console/accessibility noise in touched scope.
- Native compilation/device validation that cannot run in an office/AI environment is explicitly deferred, never inferred.

## 26. Rollback strategy

The backend must stay backward compatible during Phase 1 so rollback remains primarily a frontend deployment rollback.

Before production cutover:

- preserve a recoverable legacy React/Vite baseline in Git/deployment history.
- reconcile any production fixes through `LEGACY-PORT-LEDGER.md`.
- perform a production-equivalent Vercel preview and rollback rehearsal.
- verify auth/data/Paddle/PWA behavior.

After a failed cutover:

- restore/promote the last known-good React/Vite Vercel deployment.
- verify root/login/protected routes, Firebase auth/data, Paddle, and PWA recovery.
- if service-worker behavior changed, publish a recovery-safe worker without reload loops.
- record incident/root cause in migration status before reattempting.

## 27. Major risks

The detailed register is in `RISK-REGISTER.md`. Highest-risk categories are:

- product/visual drift
- Brain behavior drift
- Firebase schema/API incompatibility while two clients coexist
- SEO/PWA regression
- auth/deep-link regression
- billing/entitlement regression
- native dependency leakage into web/StackBlitz
- web provider leakage into native
- chart migration complexity
- keyboard/composer/gesture migration complexity
- environment-variable exposure
- AI/source-of-truth drift
- premature deletion of legacy implementation

## 28. Prohibited migration shortcuts

Do not:

- rewrite production in place while the legacy site is live.
- create permanent separate React/Vite web and React Native mobile product applications.
- create separate iOS/Android business-logic implementations.
- use WebViews/Expo DOM components for core native application screens as a migration substitute.
- use Expo Go as the fitmacros production development runtime.
- make generated Expo `ios/`/`android/` projects the default long-term source of truth under CNG.
- remove Recharts from web before a replacement reaches parity.
- rewrite Brain formulas while rewriting UI architecture.
- rename Firestore fields/Function contracts for TypeScript cleanliness while production React/Vite is live.
- initialize RevenueCat/AdMob/native Firebase in web bundles.
- initialize Paddle/AdSense in native bundles.
- auto-publish every GitHub change to production mobile users.
- report native validation from StackBlitz or web preview.
- accept new console/accessibility warnings as migration noise.
- delete Vite/Capacitor/native history before cutover and rollback confidence.

## 29. Source-of-truth order during migration

1. Latest user-approved complete repository ZIP for the active migration checkpoint.
2. Latest explicit user instruction and approved migration addenda for intentional scope changes.
3. This repository migration control set and the approved migration PDF.
4. Current implementation code/tests for exact existing behavior.
5. Approved in-session changes, which immediately become the ongoing source of truth.

Never restart from the original Phase 1A baseline after a later checkpoint has been approved.
