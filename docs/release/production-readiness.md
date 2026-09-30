## 2026-09-28 Modernization Preview login-shell runtime blocker corrective

The deployed shared-component convergence checkpoint was **not runtime-acceptable** because `PublicSiteChrome` / `AuthLoginShell` referenced an undefined `width`, producing a blank Preview before login-shell rendering. The corrective restores `useWindowDimensions()` ownership in both shells and adds a source regression guard for this class of dimension-reference failure. This does not advance production release readiness; republished browser/PWA runtime confirmation remains required, and production authenticated UI, Firebase, billing, Brain/domain logic, stores and real-user data are unchanged.

## 2026-09-28 Modernization Preview shared-component convergence checkpoint

The isolated Modernization Preview has completed a shared-component convergence corrective after Home review exposed screen-local drift. Calendar popups now render through the shared React Native `Modal` window boundary instead of inside fixed date/range controls; logged-entry remove actions are canonical Minus actions; authenticated buttons own flat pill geometry centrally; expanded Search owns the full authenticated working-space surface; normal Preview composers/details share the modal-window family; and the old Preview bottom-sheet implementation has been retired. The existing More route path is guarded explicitly through reducer/navigation regression coverage and More now consumes the shared authenticated shell/row/section primitives.

This is still **Preview-only source work**. It does not change production authenticated screens, Firebase, billing, Brain/domain calculations, production stores or real-user data, and it does not advance production release readiness. Source/static validators may verify ownership and isolation, but deployed browser/PWA and iOS/Android visual/runtime behavior — especially the calendar popup, Search continuity, More navigation and cross-screen component consistency — still requires actual target-runtime acceptance.

## 2026-09-28 Modernization Preview Home shared-modal/calendar + canonical-geometry checkpoint

The isolated Preview now reserves invariant Search header geometry, uses one responsive HeroCard size contract, carries a more neutral Light structural palette, restores fast filled Calendar selection, and replaces the oversized platform/browser picker path with one shared compact calendar popup built on the canonical React Native modal-window shell. Weight chart ranges now feed distinct series into the existing mounted-chart interpolation path, Food Details carries the richer food-information contract including persisted explanation/details, Weight Check-In reuses the same modal shell with X and `Cancel` / `Check-in`, and Food Log removal uses the shared Minus semantic. The obsolete platform-specific Preview date-picker files were removed so there is one date-selection owner.

This is **Preview-only source evidence**, not production or native-runtime acceptance. Production authenticated UI, stores, Firebase, billing, Brain/domain logic and real user data are unchanged. The shared calendar, HeroCard breakpoint geometry, Search stability, chart interpolation, modal behavior and mobile alignment still require deployed browser/PWA plus iOS/Android device review before visual/runtime acceptance.

## 2026-09-28 Modernization Preview Light-theme/motion-discipline checkpoint

The isolated Modernization Preview now uses a stronger but still calm Light-theme tonal hierarchy and stricter motion discipline: warm neutral canvas, differentiated Hero/section/entry surfaces, clearer thin borders, modestly stronger Light-mode metric presentation, 90ms interaction feedback, 140ms modal transitions, and 180ms chart-data interpolation. Expandable content no longer fades/reflows, and shared record pagination uses `Show More` / `Show Less`. No duplicate modernization implementation path was added.

This remains **Preview-only source work** and does not advance production release readiness. Production authenticated UI, Firebase, billing, Brain/domain logic, production stores and real-user data are unchanged. Browser/PWA visual review and planned native-device Preview testing remain required.

## 2026-09-28 Modernization Preview responsive workspace / chart-axis checkpoint

The isolated Modernization Preview Home now constrains desktop Top Nav/Search content to the authenticated 960px workspace, uses the corrected Eaten / Remaining / Burned Nutrients Hero composition, restores only a short Reduce Motion-aware moving selection indicator, supports `Load More` / `Load Less`, and uses a responsive Weight Hero with a five-level Target-centered Y-domain plus non-fade chart value interpolation support. These are Preview-only UI corrections and do not modify production authenticated runtime, Firebase, billing, Brain/domain logic or real-user data.

Source validators can confirm architecture and syntax, but this checkpoint still requires deployed browser/PWA visual review. Date-picker opening and rendered chart motion must be confirmed in the actual target runtime before visual/interaction acceptance.

## 2026-09-28 Modernization Preview Home professional-polish regression corrective checkpoint

The isolated Modernization Preview Home/shared layer has been corrected after deployed review showed that the previous motion pass was too broad. Full-content/chart fades and layout transitions that could stretch text or card borders are removed; remaining motion is short and interaction-specific. Search uses outside/scroll dismissal rather than a left close X, no-photo logged records use the shared Lucide Image placeholder, confirmation Delete is filled/destructive, shared form composers use a centered responsive popup-modal shell, and the fixed Weight Hero now distributes its period/KPI/chart/legend space correctly.

The web Calendar bridge was also changed so `showPicker()`/fallback click is invoked synchronously from the visible Calendar user gesture instead of after React state or `requestAnimationFrame`. This improves the source path for browser picker reliability, but **actual deployed browser/PWA calendar opening is still not accepted until runtime-confirmed**. This remains Preview-only work and does not advance production release readiness or alter production authenticated UI, stores, Firebase, billing, Brain/domain logic or real user data.

## 2026-09-28 Modernization Preview Home motion-accessibility corrective checkpoint

The isolated Modernization Preview now has a shared Reduce Motion-aware animation owner for the Home/shared interaction layer. Shared segmented/range indicators, Search state/result feedback, expandable sections, logged-record transitions, confirmation dialogs, bottom-sheet settling, Home mode changes and chart refreshes use restrained timing tokens instead of isolated hard-coded durations. Search keyboard selection is visible only after user navigation, and chart range changes transition without changing the existing chart data or semantic presentation.

This remains **Preview-only source work** and does not advance production release readiness. Production authenticated UI, stores, Firebase, billing, Brain/domain logic and user data are unchanged. Source validation can verify the ownership/structure, but actual deployed Search feel, Reduce Motion behavior, calendar opening, chart rendering and final Home visual acceptance still require browser/PWA and native-device runtime review.

## 2026-09-28 Modernization Preview Home shared-entry/motion checkpoint

The isolated Preview now carries the latest Home interaction corrective: integrated Search results, canonical Food/Weight logged-record cards with five-at-a-time pagination, confirmation-gated deletion, optional Preview weight-photo state, selected-range + Current/Target/Progress Weight Hero hierarchy, centered Weight legend, semantic icon corrections, and restrained shared motion using the existing React Native/Reanimated stack. These remain Preview-only source changes; they do not alter production authenticated UI, stores, Firebase, billing, Brain/domain logic or release evidence. Source validators and TS/TSX syntax checks are required for this checkpoint, while deployed calendar/browser behavior and final visual/device acceptance remain open.

## 2026-09-28 Modernization Preview Home deployed-review corrective checkpoint

The isolated Preview now includes the complete Home/shared corrective set from deployed review: neutral blended Search, moving page-tab selection indicators, six-slot Nutrients/Weight date-range geometry with equal Calendar treatment, a hardened web native-date click path, bordered Weight Log value wrappers with preserved delete actions, and a flat text-only full-width Log weight action. The Light appearance is brighter while Accent ownership remains limited to interactive/selected states.

This remains **Preview-only source work**. Production authenticated screens and product/domain systems are unchanged. Source validation and TypeScript syntax transpilation can verify structure, but the calendar-open behavior, tab motion, visual spacing and final Home composition still require deployed browser/PWA plus native-device acceptance before being marked visually approved.

## 2026-09-28 Modernization Preview Home conformance checkpoint

The isolated Modernization Preview Home shared-layer corrective is source-complete. It fixes the Home shell width contract, bottom-navigation center action placement, Search focus/results behavior, Light neutral appearance, unified date/range controls with platform-native calendar selection, expandable count/Guide behavior, canonical logged-food nutrition hierarchy, Weight Hero chart presentation, Weight Log pagination/row treatment, and shared drag-handle composer dismissal. The page-level tab height was intentionally left unchanged.

This is **not production migration or release-readiness evidence**. Production authenticated screens, Firebase, production stores, billing, Brain/domain calculations and user data remain untouched. Source validators and syntax transpilation pass, but a deployed Preview visual comparison plus browser/PWA and iOS/Android runtime/accessibility checks remain required before this Home implementation can be marked visually approved.

## 2026-09-27 Modernization Preview CanvasKit CSP runtime corrective

The deployed Modernization Preview reached `/canvaskit.wasm`, but the production browser CSP blocked WebAssembly compilation and left the Preview blank. The main application CSP in both Vercel configs now includes the narrow `script-src 'wasm-unsafe-eval'` capability required by React Native Skia CanvasKit while retaining `script-src-attr 'none'` and avoiding general `'unsafe-eval'` on the main application surface. This is a Preview runtime-enablement correction only; it does not change production product logic or close any deferred native/device/runtime acceptance gates.

## 2026-09-27 Modernization Preview mockup composition checkpoint

The isolated Modernization Preview now contains the approved v1.4 mockup-driven screen/state compositions and the completed canonical shared-component inventory. This remains Preview-only work and does not advance production release readiness or close production functional/domain/platform gaps. The implementation requires runtime visual acceptance in browser/PWA and iOS/Android before any phased production migration can treat it as the approved visual/interaction reference. See `docs/architecture/modernization-preview-mockup-coverage.md`.

# fitmacros production readiness baseline

## 2026-09-27 Modernization Preview Stage A source checkpoint

The UI/UX Modernization Preview foundation is now implemented as an isolated dummy-data runtime under `src/modernization-preview/**`, entered through a narrow Admin launcher and separate `/modernization` route group. The Preview explicitly bypasses production authenticated theme/auth/platform bootstraps and does not use Firebase, production stores, billing, Brain/core-engine calculations, or real user mutations. Victory Native XL + React Native Skia is established for Preview charts with a CanvasKit web setup path; production Recharts/native chart paths remain unchanged until an explicitly approved migration phase.

This checkpoint **does not advance production release readiness or close Phase 2M/native/provider/store evidence**. Preview source validation and existing source regression validators pass, and the dependency lock is structurally reconciled; dependency-backed type/test/build, actual browser/PWA CanvasKit rendering, iOS/Android compile/device behavior, keyboard/screen-reader QA and other runtime evidence remain open. The Modernization Preview must be completed and explicitly approved before production authenticated migration begins. See `docs/architecture/modernization-preview-stage-a.md`.

## 2026-09-13 post-Phase-2K validation update

The root dependency lock is now reconciled from the accepted Phase 2A–2K `package.json`, and Vercel clean `npm ci` succeeds. The first Expo web/static-export replay exposed a native-provider leak through the base protected route; `NativeProductRuntime.web.tsx` now prevents web route evaluation from initializing native RevenueCat/RNFirebase providers, with Phase 2I/2J source regression guards. Post-fix web replay and all native/device/provider/store/privacy/Firebase-deployment gates remain pending; Phase 2L is still blocked. Historical sections below that say root lock reconciliation is pending describe their earlier checkpoint and are superseded by this update for current state.


## 2026-09-12 Phase 2C native shell/navigation source checkpoint

The latest forward source checkpoint now implements the Phase 2C native protected Stack-over-Tabs shell, primary-tab state-retention policy, native stack/back ownership, safe-area/status-bar ownership, and validated protected `returnTo` handling through login/onboarding. The existing web authenticated shell remains the web owner, and Expo Router remains ordinary Universal/App Link navigation authority.

This is a source/code-audit checkpoint, not a native release proof. By explicit user instruction, dependency-backed Phase 2C tests/TypeScript, CNG/native builds, EAS evidence, device back/scroll/resume/deep-link QA, and the still-open Phase 2A/2B external gates are deferred until later substantial progress. Phase 2D has not started. See `docs/migration/react-native/PHASE-2C-NATIVE-SHELL-NAVIGATION.md` and `docs/migration/react-native/evidence/phase2c/native-shell-navigation.json`.

## 2026-09-11 Phase 2B development Firebase CNG checkpoint

Development Firebase client configuration for `app.fitmacros.app.dev` is present for both iOS and Android. The first isolated development prebuild failed because the validation harness copied `app.config.ts` into a temporary CNG workspace without copying the referenced `config/firebase/` directory. That harness-only transport defect is corrected; it does not indicate a Firebase identity, package/bundle-id, or runtime-auth defect.

A focused `npm run native:prebuild:development` rerun is required before this checkpoint advances. RNFirebase/provider runtime, native Google/Apple sign-in, session bootstrap, email-link handling, Universal Links/App Links, and real-device auth QA remain pending. Formal Phase 2A EAS/native build-and-launch evidence also remains deferred.

## 2026-09-11 Phase 2A deterministic validation correction

The 2026-09-11 StackBlitz evidence confirms Expo runtime ownership, Phase 2A source/variant configuration, development CNG prebuild, and a 100-route Expo web export, but it also proves Phase 2A was not ready for EAS linkage because strict TypeScript failed and Expo Doctor reported SDK patch drift. This repository fixes those deterministic source/type/dependency owners without changing product behavior or native identity.

A fresh dependency-backed replay is still required before the readiness state can advance: `npm ci`, `npm run migration:phase2a:validate`, `npm run native:doctor`, `npm run native:prebuild:development`, and `npm run web:build`. The existing `.expo/` ignore rule must be checked against actual Git tracking state in StackBlitz rather than duplicated. EAS linkage, remote credential verification, and both iOS/Android development build + launch proofs remain pending. Phase 2B is not release-authorized by this correction.

## 2026-09-10 Phase 2A native identity/build/signing readiness

At the 2026-09-10 Phase 2A checkpoint, the accepted forward repository was Expo-owned and Phase 2A was active for migration sequencing. The repository has since advanced through the accepted Phase 2B source implementation and the Phase 2C native shell/navigation source implementation, while the formal Phase 2A native/EAS evidence described below remains open. Repository-side native identity/build/signing configuration remains implemented: production uses `app.fitmacros.app`; development and preview use co-installable `.dev` / `.preview` identifiers; `runtimeVersion` uses the `appVersion` policy; EAS development/preview/production profiles use remote signing credentials; and production build numbers use EAS remote version ownership with auto-increment. Signing secrets remain explicitly excluded from repository/EAS upload source.

Phase 2A repository configuration is not the same as native-build proof. EAS project linkage, Apple/Android credential state, Expo Doctor, fresh clean CNG generation, iOS/Android development builds and launch evidence remain external/native-capable gates. The first successful iOS and Android development build + launch evidence also closes the deferred native-viability portion of the Phase 1 hard-exit record. EAS Update is not activated in Phase 2A; only the runtime/channel contract is defined.

## 2026-09-10 Expo protected-route build-resolution correction

The first Vercel/StackBlitz build of the Expo-only forward runtime failed before export because the base protected/onboarding route modules imported an extensionless `AuthenticatedFeatureRouteScreen` while cleanup had left only a `.native.tsx` implementation and `.d.ts` declaration. The runtime boundary is now a real universal `AuthenticatedFeatureRouteScreen.tsx` React Native module, and routing/forward validators require that runtime file so a declaration-only module cannot pass source validation again. A fresh `npm run web:build` remains required in StackBlitz/Vercel for deployment evidence; no Firebase or native-provider deployment is implied by this source correction.

## 2026-09-10 Expo-only forward ownership readiness

The forward repository is now Expo-owned and no longer carries Vite/Capacitor/`src/legacy-app` application runtime ownership. The separately frozen legacy rollback repository is the recovery path. This improves architectural readiness but does **not** close production readiness: authenticated web parity/performance is still under corrective verification, protected feature presentation still needs shared RN/RNW completion, and actual iOS/Android compile/launch evidence remains pending.


Updated: 2026-09-12

This document records the repository-level production readiness baseline. It complements physical-device testing and platform-console verification; it does not replace them.

## Automated readiness gate

Run:

```bash
npm run production:readiness:validate
```

The gate verifies:

- Node 22+ and the pinned npm package-manager baseline
- Firebase Functions Node 22 runtime
- public, HTTPS-only npm lockfile sources
- required Vercel security headers and CSP safeguards
- authoritative Firebase, Expo CNG/native-build, packaging, and release-planning scripts
- documentation alignment with the active release workflow
- explicit review markers for dependency upgrades that are intentionally deferred

The full release gate remains:

```bash
npm run release:validate
```

## Runtime baseline

- Root application: Node 22 or newer
- Firebase Functions: Node 22
- Package manager: npm 10.9.2, pinned authoritatively in `package.json`; `package-lock.json` remains npm-generated and is not required to duplicate the package-manager pin.
- Firebase deployment: repo-owned scripts under `scripts/`
- Frontend deployment: StackBlitz/GitHub to Vercel
- Native project ownership: Expo Continuous Native Generation via `npm run native:prebuild:*`; generated root `ios/` and `android/` are not repository source

## Security baseline

`vercel.json` must retain:

- Content Security Policy
- `X-Frame-Options`
- Cross-Origin Opener Policy
- `X-Content-Type-Options: nosniff`
- strict referrer policy
- Permissions Policy

Firebase server-owned daily-log and template paths must remain inaccessible to direct client writes, with backend deployment verification performed by the Firebase scripts.

## Known deferred dependency upgrades

The following major or pre-1.0 upgrades are intentionally not forced during a release-hardening pass:

- `lucide-react` 0.x to 1.x: major upgrade; requires a full icon export and visual regression audit across web, iOS, and Android.
- `@zxing/browser` 0.1.x to 0.2.x: pre-1.0 minor upgrade may contain breaking scanner behavior; requires camera, image decode, barcode fallback, and physical-device regression testing.
- `firebase-admin` 13.x to 14.x: currently outside the peer dependency range declared by `firebase-functions@7.2.5`; do not force an unsupported pairing.

Safe patch/minor dependency updates should be applied only when the matching lockfile can be regenerated from the public npm registry and the full affected validation suite can run.

## Manual production checks still required

- Vercel production environment values and domain
- Firebase project selection, Functions, rules, indexes, Storage rules, and secrets
- Paddle live mode and webhook configuration
- RevenueCat production products, entitlement, webhook authorization, and store credentials
- AdSense account approval and production slot IDs before enabling live ads
- Sentry/observability production configuration
- iOS and Android physical-device validation
- App Store and Play Store privacy, signing, metadata, screenshots, and review accounts

## Release decision

Repository validation can establish that the codebase is internally consistent. Final production readiness still requires successful platform-console checks and physical-device testing recorded in the release handoff.


## 2026-08-30 dependency security cleanup

A fresh root `npm audit` reported six development/build-tool findings in transitive dependencies only: brace-expansion, js-yaml, nanoid, postcss, tar, and undici. The lockfile was advanced within the already-declared compatible parent ranges to patched releases without changing `package.json` or forcing major upgrades:

- brace-expansion 1.x → 1.1.18
- brace-expansion 5.x → 5.0.9
- js-yaml → 4.3.1
- nanoid 3.x → 3.3.18
- postcss → 8.5.23
- tar 7.x → 7.5.22
- undici 7.x → 7.29.0

These packages are development/build dependencies in the current tree rather than shipped browser/native runtime dependencies. A registry-connected environment must still run `npm ci`, `npm audit`, and `npm audit --omit=dev` against the delivered lockfile before release. Do not use `npm audit fix --force`.

## 2026-09-07 universal migration Phase 1F readiness note

The Expo/React Native migration remains isolated from current production ownership. Master-plan Phases 1B–1D are accepted under their migration evidence. Phase 1E through Phase 1I are explicitly user-accepted for sequencing while their formal/dependency-backed evidence remains deferred as recorded. Phase 1J web-only integrations is now the active implementation candidate. `npm run migration:phase1j:validate` is designed to settle the deferred earlier gates first and then run the Phase 1J provider-boundary tests, TypeScript, Expo web export and PWA checks; actual native compile/launch evidence remains separate.

This does not change production readiness or cutover claims: React/Vite remains the live web/PWA reference and `vercel.json` remains production-owned. Phase 1H migrated the Expo/shared auth-session boundary and `/login`; Phase 1I restores onboarding/protected web presentation through the exact current feature owners while keeping native routes compile-only; Phase 1J now isolates Paddle, AdSense, Turnstile, GA4 and Sentry behind explicit web-provider boundaries and restores the current Contact provider form in Expo web. Native provider completion remains Phase 2. No Firebase/Firestore/Functions contract changed, no generated CNG native root became repository source, and no native device/EAS evidence is claimed.


## Universal migration Phase 1H readiness note — 2026-09-07

Phase 1G is accepted for sequencing with formal validation deferred. Phase 1H is an implementation candidate only, not a production-cutover approval. The candidate preserves current Firebase Auth users/UIDs and web provider mechanics, adds a shared Expo session/route-gate model, migrates `/login`, and keeps native provider activation fail-closed. `npm run migration:phase1h:validate` is still required before formal Phase 1H acceptance. No Firebase deployment, production Vercel switch, EAS/native release, or generated native root is required by this candidate. Phase 1I feature migration and Phase 2 native-provider completion remain separate gates.


## Universal migration Phase 1I readiness note — 2026-09-07

Phase 1H is explicitly accepted for migration sequencing with formal dependency-backed validation deferred. Phase 1I is now an implementation candidate only, not a production-cutover or native-release approval. The candidate restores Expo web protected-feature behavior by reusing the exact current authenticated runtime/feature owners behind a `.web` boundary, preserves current Firebase/Brain/auto-log/Paddle/scanner/account behavior, and supplies browser-free native route compile surfaces without activating native providers.

`npm run migration:phase1i:validate` remains deferred evidence for Phase 1I and intentionally settles deferred Phase 1E/1F/1G/1H gates first. Actual iOS and Android compile/launch evidence remains additionally required where the broader native gate demands it; CNG/prebuild or source validation must not be treated as native build proof. The user subsequently accepted Phase 1I for sequencing and authorized the Phase 1J candidate described below. No Firebase deployment, production Vercel switch, EAS release, generated native-root commit or React/Vite retirement is implied by that sequencing decision.


## Universal migration Phase 1J readiness note — 2026-09-07

Phase 1I is explicitly accepted for migration sequencing while its formal dependency-backed/native evidence remains deferred. Phase 1J is an implementation candidate only. Browser providers now compose through `.web` adapters/runtime ownership: Paddle remains behind `BillingService.web`, AdSense behind `AdsService.web`/`AdPlacement.web`, Turnstile behind the web bot-protection adapter, GA4 starts through the consent-aware `AnalyticsService.web` initializer, and Sentry is reached through a web observability adapter plus provider-neutral sink. Expo `/contact` reuses the current Contact form/Functions submission contract. Native/universal paths remain provider-free.

`npm run migration:phase1j:validate` remains the dependency-backed formal gate. No production Vercel ownership change, Firebase deployment, native provider activation, EAS release or React/Vite retirement is authorized by this candidate. Stop before Phase 1K for this session.
## 2026-09-09 public web theme isolation readiness note

Public marketing/auth web presentation now owns an independent public theme at the `PublicSiteChrome.web.tsx` boundary. Its initial palette intentionally matches the approved authenticated dark appearance, but it does not consume the authenticated app's persisted light/dark/system or accent preference; authenticated theme changes must not alter public web styling. The Phase 1G source validator guards this independent boundary. This change does not alter provider configuration, data contracts, security headers, dependencies, or native behavior.

## 2026-09-09 Expo web auth/theme regression readiness note

The first live public theme isolation exposed regressions at four shared Expo/web ownership boundaries. Source now re-resolves public theme semantic aliases locally, uses unique SSR-safe SVG gradient ids for the shared fitmacros brand mark, clears completed Google popup auth handoff in the Expo session provider, and restores authenticated document theme/accent synchronization through the Expo web bootstrap. Public marketing/auth uses its independent public theme, currently seeded from the dark visual baseline, and does not consume authenticated theme/accent preference. No Vercel security header was weakened; the existing `Cross-Origin-Opener-Policy: same-origin-allow-popups` contract remains. A fresh `npm ci` + `npm run web:build` plus live checks of `/`, `/login`, Google sign-in completion and representative protected navigation/theme states are required before this regression is considered closed.

## 2026-09-10 Phase 1 corrective web navigation readiness

Before Phase 1 web cutover can be considered stable, live web QA must confirm that Google/Facebook/email provider handoff does not add an extra auth-boundary full-screen loader and that primary/secondary authenticated navigation is Expo Router-owned. BottomNav, TopNav and More/settings must land on their canonical paths without returning to `/today`; the legacy UI store is presentation compatibility state only during the remaining protected-screen migration. This checkpoint does not defer broken authenticated web navigation to Phase 2.

## 2026-09-10 — Authenticated navigation perceived-speed hardening

The forward Expo web runtime now distinguishes initial authenticated startup from normal protected navigation. One real protected bootstrap loader is retained only until the current authenticated user object completes its first bootstrap. Later sibling route changes keep the app chrome mounted; warm routes render immediately, while only genuinely unresolved first-load screen/module/data states may use the existing screen-shaped skeleton. The former fixed 140 ms skeleton minimum is removed.

The bottom-navigation fade is also intentionally retired. The fixed navigation pill, bottom safe-area geometry and physical content clearance remain, but the `ContentFrame` mask and `BottomNav` scrim/fade layer are removed. Production QA must confirm no route-level full-screen loader after initial startup, no forced skeleton flash for warm routes, and no bottom-nav fade while scrolling representative Today/History/Quick Log/Insights/Meals content.

## 2026-09-10 — Login restoration-loader correction

Production QA found an unnecessary full-screen loader on initial `/login` entry while Firebase restored session state. The auth route now renders its safe public login surface during restoration; only protected/onboarding routes retain the guarded restoration loader. The existing non-sensitive authenticated-browser session hint remains responsible for hiding `/` and `/login` pre-hydration when a returning browser is already known to have a session, with Firebase remaining authoritative. Verify a logged-out `/login` opens directly to the sign-in UI without an intermediate spinner and a returning authenticated browser still redirects to the protected app without visibly settling on the login surface.


## 2026-09-13 Universal React Native Phase 2J–2K source checkpoint

Native analytics/Crashlytics/notifications/consent (Phase 2J) and native AdMob (Phase 2K) are implemented at source level under the user-authorized validation deferral. This is not runtime/release evidence. Phase 2J changes Firebase Functions and therefore requires a tested backend deployment before native notification registration/delivery can be relied upon. Both phases add native dependencies and require root lock reconciliation plus fresh CNG/native builds. Real-device notification delivery, consent behavior, UMP/ATT, AdMob test/live configuration, accessibility and App Store/Play privacy disclosures remain open release gates.

## 2026-09-27 Modernization Preview auth-boundary navigation corrective

The browser Preview launcher now crosses the production/Preview isolation boundary with full-document navigation. This prevents an Expo Router transition from tearing down the production `AuthSessionProvider` while the outgoing Admin route is still rendering. Direct `/modernization` browser loads are recognized by the root layout before production auth runtime mounts, and web Close Preview returns to `/admin` through a fresh document navigation. The Preview remains deterministic/local-only and does not authenticate or consume production auth state.


### Modernization Preview visual-conformance corrective — 2026-09-27

Source corrective completed for the isolated Preview foundation: neutral Light/Dark appearance ownership, accent-only Forest/Indigo/Burgundy semantics, canonical shared HeroCard/shell/tab geometry, production-derived onboarding composition, freely inspectable Auto-Log/Simulator states, and strengthened primary-nav interaction targets. This does not authorize production authenticated-screen migration; deployed visual/runtime review remains required before the Preview can be accepted.


## 2026-09-28 Modernization Preview desktop/modal corrective readiness note

Source guards now protect the responsive Preview web sizing, immediate tab/range selection behavior, canonical `Utensils` meal-log icon, pill-shaped destructive confirmation actions, and centered Food Details modal-window contract with semantic bordered nutrition tiles. These changes are isolated to the Modernization Preview and do not alter production authenticated UI or product/domain behavior. Deployed desktop/mobile visual QA remains required; source validation alone is not visual acceptance.

## 2026-09-29 Modernization Preview Home structure-first readiness note

The isolated Modernization Preview now restores the approved explicit Home structure: shared `Nutrients | Weight` tabs, shared 44px Nutrients date and Weight range controls, one canonical Home HeroCard footprint, shared Guide/Food Log/Weight Log shells, shared authenticated gutters, Top Nav Search + Bell ownership, and floating-nav clearance derived from nav plus safe-area geometry. A subtle translucent active-location pointer is present, but notched/cradled Bottom Nav geometry, custom icon artwork, advanced motion and decorative polish are intentionally deferred. This checkpoint changes no production authenticated UI, stores, Firebase, billing or Brain/domain behavior. Source validation does not close browser/PWA/native visual or accessibility acceptance; those remain release evidence requirements before any production migration.


## 2026-09-30 Modernization Preview Today mockup corrective readiness note

Today’s Preview-only structure now matches the approved carousel mockup contract, with no Home tabs/date/range controls or Weight Log. Home Hero/Guide/Food Log shells are neutral and outline-free; count pills and Bottom Nav selection remain theme-neutral rather than Accent-driven. Bottom Nav selection is a persistent animated indicator with reduced-motion handling and press feedback. Admin can launch the isolated Preview directly at Login, Onboarding or Main. Production authenticated stores, Firebase, billing and Brain/domain behavior are unchanged. Browser/PWA/native visual acceptance remains required after deployment.
