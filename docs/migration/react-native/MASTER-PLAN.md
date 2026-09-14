# fitmacros universal React Native migration master plan

Status: approved architecture; original PDF controls. As of 2026-09-07, Phase 1A is closed, Phase 1B is accepted, and Phase 1C is the next authorized phase. Phase 1B item 4 used the explicit user-approved backup-recovery exception recorded in `evidence/phase1b/native-ownership-backup-exception.json`; this overrides only the Git-specific recovery mechanism, not the requirement to preserve legacy recovery or the rest of the migration sequence. Existing later-phase implementation remains pre-existing groundwork until its controlling phase is audited.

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
| Node contract at Phase 1A baseline | `.nvmrc` = 22; root `engines.node >=22`; Functions `engines.node = 22` |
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

The migration-specific intent below is preserved from the controlling plan. The canonical day-to-day development mechanics and exact Workflow 1/2/3 names are defined in `docs/dev-rule/development-workflows.md`; that workflow document does not change migration phase sequencing, gates, ownership, or cutover rules.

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

The controlling high-level sequence is taken directly from the approved PDF. Small repository checkpoints may subdivide one phase, but they must not replace or rename later phases.

### Phase 1A — Freeze, inventory and executable baseline

Freeze the exact legacy recovery artifact, executable/source validation evidence, route/feature parity inventory, representative visual references, Brain/domain golden expectations, integration contracts, and Vercel delivery/security contract. See `PHASE-1A-CLOSURE.md`.

### Phase 1B — Create the Expo universal foundation

Establish Expo SDK 57 + TypeScript + Expo Router, `src/app`/Metro/static-web output, expo-dev-client/CNG, app/EAS configuration and application variants, exact Node/npm/lockfile compatibility, Expo Doctor/dependency checks, and platform dependency boundaries. Phase 1B is accepted. Item 4 completed under the explicit user-approved backup-recovery exception: the checksum-pinned legacy archive plus additional user-retained backups protect recovery, root `ios/` and `android/` are removed from repository source, and Expo CNG owns generated native roots. See `PHASE-1B-FOUNDATION.md`.

### Phase 1C — Migrate Brain/domain contracts first

Preserve the canonical Brain/domain implementation, port existing boundary/golden tests, create typed public contracts, and prohibit formula drift. Already-approved runtime work exists as early groundwork but does not by itself accept the phase.

### Phase 1D — Data, Firebase and environment abstraction

Establish platform-neutral auth/data repository contracts, web Firebase JS implementations, native React Native Firebase implementations as required for compile validation, stable Functions/server boundaries, and safe VITE-to-EXPO client environment mapping. Existing adapter work is early groundwork only.

### Phase 1E — Universal design system and UI primitives

Migrate approved tokens and shared primitives to universal React Native architecture without redesigning product behavior.

### Phase 1F — Expo Router and web route architecture

Map every canonical route into Expo Router groups, preserve protected/noindex semantics, statically enumerate article slugs, define global web head requirements, keep native/web layouts decoupled, and preserve deep-link intent. Existing route-shell work is early groundwork only.

### Phase 1G — Public website, SEO and PWA migration

Migrate real public page/article presentation and preserve SEO/PWA/root-asset/service-worker/Vercel contracts. Existing static-export/SEO/PWA infrastructure is early groundwork only; placeholder routes are not public-page parity.

### Phase 1H — Authentication/session migration

Restore supported web auth behavior, preserve Firebase UIDs/session semantics, establish shared auth/session state, preserve onboarding-vs-onboarded startup routing and real loader lifecycle behavior, and keep native provider mechanics behind adapters.

### Phase 1I — Protected feature migration sequence

Migrate protected product behavior in dependency order:

1. Onboarding + Profile fundamentals
2. Today / daily logging
3. History
4. Quick Log
5. Meals/templates + auto-log
6. Insights + Projection
7. Premium / billing UI
8. Notifications, More/settings, account lifecycle
9. Assisted entry/scanner web behavior
10. Admin + Wiki + remaining protected utilities

Each feature requires web parity and native compile viability before dependent work is accepted.

### Phase 1J — Web-only integrations inside the universal repo

Keep Paddle, AdSense, Turnstile, GA4/web observability and other browser-only providers behind web adapters and shared contracts so they do not leak into native bundles.

### Phase 1K — Vercel/build/release pipeline migration

Transfer production web build ownership from Vite to Expo static export, migrate Vercel output/headers/rewrites, update validators/release classification, and preserve StackBlitz/web build viability.

### Phase 1L — Continuous native compile gate

Continuously prove the universal architecture can generate/compile/launch native development builds at meaningful foundation/dependency/feature milestones; native visual polish remains Phase 2.

### Phase 1M — Full parity, cutover and retirement

Complete the parity matrix, run full web/PWA/integration/native smoke evidence, rehearse rollback, obtain explicit user approval, promote Expo web to production, monitor, and only then retire legacy Vite/Capacitor ownership.

### Phase 2 — Native mobile completion and polish

Complete native navigation, keyboard, sheets/composers, gestures, lists, charts, camera, native auth/deep links, RevenueCat, notifications, analytics/crash reporting, AdMob when separately approved, real-device QA, signing, EAS/store release. Phase 2 is not a second rewrite.

#### Phase 2L — Offline, background and future health integration

- Native offline behavior belongs to RNFirebase Firestore persistence/local state rather than the PWA service-worker model.
- Background processing is added only for a demonstrated product requirement and must respect OS scheduling limits.
- HealthKit/Health Connect, widgets, Live Activities, Apple Watch and Wear OS are later capabilities unless the user explicitly brings them into scope.
- The first mobile release must not be blocked by speculative future integrations.

The 2026-09-14 Increment 1 source policy records current RNFirebase ownership, keeps server-owned Function operations network-required without inventing a durable background queue, and reconciles the native consent adapter with the already-active Phase 2J runtime. Runtime network-loss/recovery evidence remains deferred to Workflow 2.

#### Phase 2M — Native release gate

The 2026-09-14 Increment 2 first-release parity pass activates native Profile avatar/photo, Function-backed usage quota and account lifecycle, adds navigation-owned More/settings discoverability, and records Brain-memory/session-warmup/Admin as audited non-consumers/platform-specialized seams rather than blindly implementing them. `expo-image-picker` changes the native build input, so prior compile proof must be refreshed in Workflow 2. No Firebase deployment was performed.

Phase 2M remains an evidence gate. Source preparation may happen in Workflow 1, but native install/launch, real-device behavior, accessibility, signing/deep links, provider/store/privacy configuration, internal testing and final release readiness cannot be marked passed without the corresponding Workflow 2/EAS/store evidence.

As of the 2026-09-14 Increment 3 checkpoint, Workflow 1 source preparation is complete: release-parity owners are guarded, production RevenueCat/AdMob fail-closed source policy is checked, and user-facing migration placeholders were removed from normal native public/not-found flows. This does not change the Phase 2M exit gate; runtime/native/device/provider/store/accessibility/internal-distribution evidence remains open.

### Historical internal checkpoint mapping

The already-approved internal labels `1B.1`–`1B.6` are retained only for traceability:

| Internal label | Work already present | Correct master-plan relationship |
| --- | --- | --- |
| 1B.1 | Expo/TS/Router/dev-client/config foundation | Phase 1B groundwork |
| 1B.2 | route groups/platform shells | Phase 1F groundwork + Phase 1B router-root setup |
| 1B.3 | static web/PWA/SEO infrastructure | Phase 1G groundwork + Phase 1B static output |
| 1B.4 | platform/data service boundaries | Phase 1D groundwork + Phase 1B item 9 |
| 1B.5 | Brain/domain/runtime compatibility | Phase 1C groundwork |
| 1B.6 | composed deterministic foundation gate | internal validation checkpoint only |

Do not roll this work back. Also do not use these historical labels to skip the actual master-plan gates.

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
