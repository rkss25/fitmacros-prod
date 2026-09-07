# fitmacros React Native migration risk register

Likelihood and impact are qualitative: Low / Medium / High / Critical impact where appropriate.

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Product behavior drift | High | High | Route/feature parity matrix, current code/tests as reference, small checkpoints | User action produces different data/state/result without approved change | All Phase 1 |
| Visual drift | High | High | Reuse design tokens/intent, compare key viewports, shared-component-first migration, classify intentional differences | Layout hierarchy/spacing/typography changes unrelated to platform need | Feature migration |
| Brain logic drift | Medium | Critical | Preserve engine, 31-scenario suite, boundary tests, avoid formula + UI rewrite together | Scenario or calculation output changes for same input | 1B.5 and feature migration |
| Firebase contract breakage | Medium | Critical | Shared schemas/contracts, backward-compatible dual-client window, emulator tests | Legacy production fails after migration-branch backend change | 1B.4 through cutover |
| Firestore security regression | Low/Medium | Critical | Rules remain authoritative; no client trusted-write shortcuts; emulator tests before deploy | New native path depends on writes denied/incorrectly allowed by rules | 1B.4 / Phase 2 |
| Authentication regression | High | High | Shared AuthService/session state, provider adapters, preserve UIDs, test provider cancellation/refresh/relaunch | duplicate account, stuck startup, wrong onboarding route, callback failure | 1B.4, feature auth, Phase 2 |
| Billing regression | Medium | Critical | Paddle.web / RevenueCat.native isolation, backend entitlement authority, provider contract tests | checkout provider initializes on wrong platform or purchase fails to sync | 1B.4, feature premium, Phase 2 |
| Premium entitlement regression | Medium | Critical | Keep `users/{uid}/entitlements/premium` as source, same interpretation in stores/UI | paid user loses access or free user is incorrectly granted access | All billing/data migration |
| PWA regression | High | High | Preserve manifest/service-worker contract, adapt Expo output paths deliberately, install/update/offline tests | install prompt disappears, stale cache, update loop, auth/API cached | 1B.3 through cutover |
| SEO regression | High | High | Static export, exact routes/canonicals/robots/sitemap, generated HTML validation | public page becomes client-only, URL changes, noindex/index flips | 1B.2-1B.3 and cutover |
| `ads.txt` / AdSense regression | Medium | High | Preserve root path/content/header contract and web-only ad runtime guards | crawler cannot read `/ads.txt` or live script loads outside gates | 1B.3 / integrations |
| Analytics regression | Medium | High | Shared event catalog, consent gate, platform adapters, avoid duplicate providers | missing/duplicate events or events before consent | 1B.4 / integration migration |
| Consent regression | Medium | Critical | Preserve preference meanings and migration semantics, platform-accurate storage/copy | existing choice reverses or analytics/ads start without gate | 1B.4 / cutover / Phase 2 |
| Route/URL regression | High | High | Expo Router route groups without URL changes; route manifest parity tests | canonical path changes, back behavior breaks, protected route becomes indexable | 1B.2-1B.3 |
| Legacy Vite namespace relocation breaks production reference | Low/Medium | Critical | move orchestration only to `src/legacy-app`, update all source/scripts/imports together, retain Vite bootstrap and run legacy validators/build | Vite import failure, route tests fail, SEO/PWA validator cannot find route manifest | 1B.2 |
| Data corruption | Low/Medium | Critical | No schema redesign for migration convenience, server-owned writes remain server-owned, safe test accounts/emulators | documents written with incompatible shapes or target snapshots lost | 1B.4 / features |
| Native dependency incompatibility | High | High | Use stable Expo-compatible packages, `expo install`, doctor/CNG gates, isolate native imports | Metro/prebuild fails or native package requires ad-hoc generated edits | 1B.1 onward |
| Expo/RN version compatibility | Medium | High | Re-check official stable compatibility at exact install time; pin lockfile; dedicated upgrades | peer conflicts, doctor failures, unsupported Node/iOS baseline | 1B.1 |
| React Native Web incompatibility | Medium/High | High | Allow web-specific React DOM/adapters; never force RNW where browser quality suffers | semantic/SEO/provider/accessibility behavior degrades | 1B.2-1B.3/features |
| Native dependency breaks web/StackBlitz | High | High | `.web/.native` boundaries, no top-level native imports in universal modules, web build tests | StackBlitz/web export fails from native module resolution/runtime globals | 1B.1 onward |
| Web provider leaks into native | Medium | High | platform billing/ads/analytics/auth modules, boundary tests | Paddle/AdSense/window/document code imported by native bundle | 1B.4 onward |
| Chart migration | High | High | Shared chart view model, retain Recharts.web for parity, native spike before lock-in | native performance/accessibility poor or numbers diverge | Insights/Phase 2 |
| Composer/sheet migration complexity | High | High | Preserve ComposerContent contract; native sheet uses keyboard/safe-area/gesture primitives; web shell separate | hidden focused fields, drag/scroll fights, double resize | Quick Log/Meals/Phase 2 |
| Onboarding gesture/control migration | High | High | Preserve validation/domain state; use platform-appropriate pickers/gestures | saved values differ, flow jumps, native input becomes awkward | feature migration / Phase 2 |
| Environment variable exposure | Medium | Critical | Inventory before rename; only client-safe config to `EXPO_PUBLIC_*`; server secrets stay server-managed | secret/API credential copied into app config/public env | 1B.1/1B.4 |
| Vercel deployment regression | Medium | High | Production-like preview, preserve headers/rewrites/static root assets, rollback rehearsal | Firebase auth helper, CSP, static rewrites or protected fallback break | 1B.3/cutover |
| App Store / Play release failure | Medium | High | Phase 2 signing/privacy/product/link/device checklists, internal testing first | store validation/privacy/billing/signing rejection | Phase 2 |
| Cross-platform behavior drift | High | High | shared domain/view models/contracts, same fixture inputs, platform adapters only | web/iOS/Android produce different mutations/calculations | All migrated features |
| Accessibility regression | Medium | High | shared primitive defaults, semantic web, RN accessibility props, VoiceOver/TalkBack later | new unlabeled controls, broken focus, tiny targets, dynamic-type overflow | UI migration / Phase 2 |
| Console/runtime warning normalization | Medium | Medium/High | touched scope must be clean; warnings are tracked blockers unless explicitly accepted | red screens, recurring RN warnings, browser console noise | All implementation phases |
| AI/source-of-truth drift | High | Critical | `STATUS`, ADR, parity, checkpoints, one complete ZIP per checkpoint | later session starts from old ZIP or reverts approved architecture | All phases |
| Premature deletion of legacy implementation | Medium | Critical | explicit cutover gate, recoverable Git/deployment baseline, deletion only after stable production | Vite/Capacitor removed because Expo skeleton merely builds | Phase 1 retirement only |
| Production fix divergence during migration | High | High | `LEGACY-PORT-LEDGER.md`, reconciliation window before cutover | live React/Vite gets fix not represented in migration branch | Entire dual-client window |
| Package/version churn during long migration | High | Medium/High | pin foundation versions; upgrades are dedicated audited checkpoints | opportunistic upgrades mixed with feature work | All phases |
| Minimum iOS baseline surprise | Medium | High | explicitly accept actual stable Expo minimum before 1B.1; do not silently downgrade/upgrade architecture | selected Expo line excludes needed user/device support | 1B.1 / Phase 2 |
| CNG configuration escape hatch abuse | Medium | High | persistent native changes go through config/plugins/modules; ADR required for exception | generated Xcode/Gradle files become hand-edited source of truth | 1B.1 / Phase 2 |
| EAS Update misuse | Medium | High | explicit runtimeVersion/channels; release planner distinguishes native binary vs OTA | JS update references unavailable native module/config | Phase 2 release |
| Validation false positives | Medium | High | record exact command/output/environment; never infer native tests | docs say "passed" without executable evidence | All phases |

## Phase 1B.1 additions

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Expo CNG overwrites legacy Capacitor native projects | Medium | Critical | Do not run `expo prebuild` directly in the mixed checkpoint while committed `ios/`/`android/` are still Capacitor owners; validate CNG only in an isolated clean copy and transition ownership only at an approved checkpoint | generated Expo changes appear inside current Capacitor projects or native baseline validator suddenly drifts | 1B.1–1B.6 |
| Temporary Expo Router root becomes permanent architecture | Closed | High | Phase 1B.2 removed `src/expo-foundation/`, removed the custom router-root config, and transferred standard `src/app/` ownership to Expo Router | regression would be reintroducing a custom route root or a second universal route tree | closed in 1B.2 |
| Dual-runtime dependency conflict | Medium | High | Pin the SDK 57 compatibility set, run `expo install --check`/Expo Doctor, and continue running legacy Vite tests/build until cutover | Expo dependency alignment forces legacy React/Vite regression or Vite dependency resolution changes unexpectedly | 1B.1 through cutover |


## Phase 1B.3 checkpoint additions

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Expo static-export evidence unavailable in current AI environment | Medium | High | Keep source validator strict; require `npm ci` + `npm run expo:web:build` in StackBlitz/local before treating export parity as proven | source config passes but no generated `dist/` can be inspected | 1B.3 acceptance |
| SEO metadata bridge drifts from current legacy route contract | Low/Medium | High | Resolve metadata directly from the verified legacy owner and validate every route/exported HTML file | duplicated metadata appears or route title/canonical differs between runtimes | 1B.3 through public migration |
| Dual-bundler service-worker cache drift | Medium | High | Preserve current worker policy and recognize both `/assets/` and `/_expo/static/`; run installed-PWA update/offline tests before cutover | stale build, wrong asset namespace, reload loop, authenticated endpoint served from cache | 1B.3 through cutover |
| Expo preview Vercel headers drift from active production security contract | Medium | High | Keep production config untouched; source validator compares required headers/rewrites; reconcile production changes into migration candidate | CSP/security/auth-helper behavior differs in migration preview | 1B.3 through cutover |

## Phase 1B.4 checkpoint additions

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Provider leakage across platform bundles | Medium | Critical | `.web`/`.native` adapters plus source guard forbid browser/Capacitor providers in Expo native and deferred native SDKs in web | Expo native bundle imports Paddle/AdSense/Firebase JS/Capacitor or web export initializes a native-only SDK | 1B.4 onward |
| Adapter contract becomes a second business-logic owner | Medium | High | adapters delegate/provider-map only; Firestore paths, entitlement rules, Brain logic, quotas and product decisions remain in existing domain/repository/backend owners | formulas, entitlement decisions, Firestore paths or mutation semantics appear under `src/platform/**` | 1B.4 onward |
| Pending native adapter mistaken for completed native parity | Medium | High | deferred services remain explicit `mode: pending` / `available: false`; Phase 1D auth/data now use non-null fail-closed compile shells while billing/camera/ads/notifications remain deferred as documented | a handoff claims a pending compile shell or reserved provider is a working native Firebase/auth/billing/camera/ads/notification flow | 1B.4 through Phase 2 |
| Legacy web delegation becomes permanent coupling | Medium | Medium/High | treat legacy imports as a dual-runtime migration bridge; move stable shared contracts to durable owners during the relevant feature/data checkpoints | production cutover approaches while universal web still depends on `src/legacy-app` or provider boundaries cannot be tested independently | 1C through cutover |


## Phase 1D checkpoint additions

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| RNFirebase-target compile shell is mistaken for a live native provider | Medium | High | native auth/data adapters stay `pending`, `available: false`, fail closed, and record the intended RNFirebase module family without claiming installed packages or device validation | feature code starts depending on native Firebase success or a handoff calls the pending shell production/native parity | Phase 1D through Phase 2 |
| Client environment mapping exposes server-only configuration | Low/Medium | Critical | explicit VITE→EXPO_PUBLIC allowlist, server-only denylist, source validator, and independent `functions/.env` ownership; values never copied into source/docs | Paddle/Resend/webhook/allowlist/server credential appears under `EXPO_PUBLIC_*` | Phase 1D onward |
| Functions endpoint catalog drifts from backend ownership | Low/Medium | High | `functionsContract.ts` records names only; source validator verifies every client/server endpoint remains exported from `functions/index.js`; implementation stays in `functions/**` | endpoint disappears/renames or privileged implementation appears in `src/app`/`src/data` | Phase 1D through cutover |
| Provider-neutral repository contract becomes a second schema/business owner | Medium | High | contract groups and path templates describe stable shapes/ownership only; serializers, rules, domain logic and mutations remain in current repositories/Functions | data contract begins normalizing product values, granting entitlement, changing paths, or bypassing server writes | Phase 1D onward |


## Phase 1B.5 checkpoint additions

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Universal Brain wrapper drifts from canonical engine output | Low/Medium | Critical | runtime delegates only to `publicRuntime`; canonical scenario parity test compares equivalent inputs/outputs; no copied formulas | wrapper starts transforming calculation values or scenario parity differs | 1B.5 onward |
| Platform date/time/global differences alter Brain/domain behavior | Medium | High | keep date/day-key utilities canonical and platform-neutral; prohibit browser globals in runtime; add timezone/runtime fixtures as migration progresses | same fixture yields different day key/target/history interpretation across runtimes | 1B.5 through features |
| Browser-safe template usage storage probe is mistaken for native persistence parity | Medium | Medium/High | document that absent storage returns the existing safe fallback; native durable storage remains a platform/data concern for a later authorized integration | native code assumes template usage is persisted merely because the domain module imports successfully | 1B.5 / feature migration |
| Store/provider/UI ownership leaks into universal runtime | Medium | High | source guard prohibits `src/stores`, React UI, Firebase/provider SDKs and platform adapters from `src/runtime/**`; runtime state is a plain snapshot contract | runtime imports Zustand hooks, Firebase repositories, `window`, or platform SDKs | 1B.5 onward |
| Type wrapper becomes an excuse for simultaneous Brain rewrite | Medium | Critical | allow existing JS engine/domain under TypeScript compatibility; Phase 1C types only stable public profile/target/history/output shapes and formal acceptance runs canonical scenario/boundary tests; algorithm conversion requires a separate approved change with golden evidence | formulas or canonical engine modules are translated/refactored during route/UI migration | Phase 1C through feature migration |
| Bundler alias drift between Expo/TypeScript and legacy Vite/Vitest | Medium | High | keep one documented `@ -> src` contract and validate both toolchains before accepting runtime bridge changes | Expo/typecheck resolves a module that Vite dev/test/build cannot resolve | 1B.5 through cutover |
| Platform-suffix runtime files are invisible to TypeScript | Medium | High | keep `.web`/`.native` runtime implementations and add type-only neutral declarations where TypeScript needs an extensionless contract | Metro resolves at runtime but `tsc --noEmit` reports missing extensionless platform module | 1B.3 onward |
| Stale superseded config survives ZIP merge in StackBlitz | Medium | Medium/High | foundation validator forbids `metro.config.js` beside `metro.config.cjs`; apply checkpoints to a clean tree or delete superseded files explicitly when a workspace merge cannot remove them | Expo Doctor/export reports the old CommonJS-in-ESM Metro error even though the approved ZIP contains only `.cjs` | All migration checkpoints |
| Partial workspace upload drops binary public assets | Medium | High | Validate registry-to-disk asset parity before Expo export and package complete repo ZIPs | Expo export fails while copying a referenced public file | 1B.6 onward |
| Integration gate accidentally mutates legacy native projects | Low | Critical | Run Expo Prebuild only through the isolated temporary-workspace validator and compare legacy native directory hashes before/after | committed ios/android files change during foundation validation | 1B.6 |


## Phase-control reconciliation risk — 2026-09-04

| Risk | State | Severity | Mitigation | Warning sign | Gate |
| --- | --- | --- | --- | --- | --- |
| Master-plan phase-number drift causes later work to start out of order | Closed for governance; monitor continuously | Critical | controlling PDF titles are now reproduced in `MASTER-PLAN.md`, `CHECKPOINTS.md`, `STATUS.md`; `migration:phase1a:validate` rejects the known Phase 1C/onboarding mislabel | any prompt/doc says onboarding/Profile is Phase 1C or treats internal 1B.1–1B.6 as the master-plan sequence | every migration checkpoint |
| Native ownership transfer loses the recoverable legacy Capacitor baseline | Closed for Phase 1B; monitor backups | High | checksum-pinned full legacy archive plus user-confirmed additional full backups are the accepted recovery protection; exception is machine-recorded | future cleanup removes or contradicts the recorded recovery evidence, or reintroduces untracked legacy native ownership assumptions | Phase 1B item 4 / later rollback |
| Missing authenticated screenshot baseline allows visual regressions to go unnoticed | Phase 1A waived; later per-route risk remains | High | six public/static references and the preserved 20-state capture contract remain historical references; future presentation-route migration must gather the evidence required by its own gate instead of treating the Phase 1A waiver as visual parity proof | a later UI route is declared parity-complete without its controlling visual/regression evidence | later presentation-route gates |

## Phase 1B foundation candidate risks — 2026-09-04

| Risk | State | Severity | Mitigation | Warning sign | Gate |
| --- | --- | --- | --- | --- | --- |
| CNG ownership transfer removes the only recoverable Capacitor native baseline | Closed by explicit user-approved backup exception | Critical | checksum-pinned legacy full-repo archive plus additional user-retained full backups preserve recovery; root native projects are now CNG-generated/ignored | recovery archive/checksum is lost or a future session falsely claims no legacy backup exists | Phase 1B item 4 / later rollback |
| Development/preview identifiers lack later provider registrations | Expected future work | High | Phase 1B establishes install identities only; register Firebase/Auth/billing/native provider identifiers in their controlling phases before provider-enabled builds are accepted | dev/preview build reaches provider flow with unregistered bundle/package ID | Phases 1D/1H/2 |
| Local/EAS Node drift creates non-reproducible Expo/Firebase tooling | Mitigated; monitor | Medium | `.nvmrc` and all EAS profiles pin `22.23.1`; repo tooling fails closed on another runtime | local validation uses a different Node patch or EAS profile omits the pin | Phase 1B item 7 onward |
