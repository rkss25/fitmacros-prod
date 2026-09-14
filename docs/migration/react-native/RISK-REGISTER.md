## 2026-09-14 Phase 2M source-preparation risks

| Risk | Severity | Mitigation / current disposition | Closure evidence |
| --- | --- | --- | --- |
| Source-complete label is mistaken for native release PASS | Critical | all Phase 2M docs/evidence use `SOURCE PREPARATION COMPLETE` and keep runtime/release gate OPEN | Workflow 2 evidence matrix fully closed |
| Production billing silently falls back to Test Store | Critical | source validator guards production Test Store block + platform public SDK key requirement | production EAS/store sandbox/internal verification |
| Live AdMob requests start with partial live configuration | High | source validator guards explicit live enablement + app ID + unit ID requirement | device UMP/ATT/test/live verification |
| User sees migration/development copy in normal routes | Medium | public and not-found native flows use durable product language; source gate rejects known migration copy | native/web route smoke |

## 2026-09-14 Increment 2 parity risks

| Risk | Severity | Mitigation / current disposition | Closure evidence |
| --- | --- | --- | --- |
| New image-picker native dependency invalidates prior compile proof | High | Pin Expo-compatible `expo-image-picker ~57.0.17`; keep CNG permission config in source; do not reuse Stage 6 compile as current proof | clean iOS/Android CNG compile + launch in Workflow 2 |
| Native profile-photo implementation drifts from web document contract | High | preserve bounded embedded `photoURL` + self-hosted avatar references; no new Storage/schema owner | web/native account can read same avatar/photo records; device QA |
| Native no-Origin HTTPS support weakens browser request protection | High | only allow missing Origin for `platform=ios/android`; affected endpoints immediately require Firebase bearer auth; browser Origin policy unchanged | full Functions suite + deployed native smoke |
| Deletion grace state hydrates normal product data before restore decision | High | protected native runtime checks lifecycle before normal store bootstrap | device login/delete/restore/relaunch QA |
| Pending-repository cleanup creates dead infrastructure | Medium | Brain memory/session warmup/admin remain pending unless an actual native consumer requires them | consumer audit recorded in Increment 2 doc |
| Native secondary-route discoverability remains fragmented | Medium | navigation-owned More/settings surfaces canonical existing routes without new `/more` URL | device navigation/back/accessibility QA |

# fitmacros React Native migration risk register

## 2026-09-14 Phase 2L Increment 1 risk update

| Risk | Severity | Current treatment | Closure evidence |
| --- | --- | --- | --- |
| Stale migration validators could reject valid Phase 2 native ownership or encourage rollback to the Phase 1 compile shell | High | Phase 1D and platform-adapter validators now assert the current provider architecture while preserving web/native boundary guards | Current source validators PASS; future provider changes must update the same guards deliberately |
| Native server-owned Function operations could be mistaken for Firestore-offline-capable mutations | High | `nativeHttp.native.ts` explicitly declares network-required/no-durable-queue semantics and returns `native_function_network_required` on transport failure | Workflow 2 airplane-mode/network-recovery QA plus product-screen retry/error UX review |
| A speculative background/health/watch dependency could expand first-release scope and destabilize CNG/store/privacy work | Medium/High | Phase 2L validator rejects the currently identified speculative dependency classes; no such dependency added | Explicit user-approved product requirement plus dedicated architecture/privacy/build evidence before adding one |
| Consent could split into duplicate native state/persistence models | High | Native consent service now exposes the same shared runtime but leaves persistence with the existing Phase 2J hook/AsyncStorage/Firestore path | Focused tests + device consent persistence/analytics/ads gating QA in Workflow 2 |
| Secondary native Firebase fallbacks could be mistaken for Phase 2L requirements and implemented blindly | Medium | Seven remaining capabilities stay explicit pending seams and are deferred to consumer/parity audit | Increment 2 consumer-level implementation decisions and focused validators |

## 2026-09-13 Stage 6 validation risks

| Risk | Current status | Impact | Mitigation / disposition | Trigger / warning sign |
| --- | --- | --- | --- | --- |
| Expo Constants build phase fails from source paths containing spaces | **Confirmed environment/tooling constraint** | High for local iOS compile | keep the GitHub-linked repo path unchanged; create a disposable no-space validation copy for native compile/install evidence | `EXConstants` phase/Xcode 65 only when source path contains spaces |
| Google Mobile Ads 25.4.0 Kotlin metadata exceeds Expo SDK 57 compiler line | **Mitigated by compatibility pin** | High | pin `react-native-google-mobile-ads` exactly to `16.3.4`; revisit only with an audited Expo/Kotlin/toolchain upgrade | `compileDebugKotlin` metadata `2.3.0`, expected `2.1.0` |
| Successful compile is mistaken for launch/runtime proof | **Open** | High | keep compile, emulator boot, install, route smoke, EAS and real-device evidence as separate gates | docs mark Stage 6 complete before APK/app installation and route smoke |
| Preserved native artifact path is missing during install | **Procedural / open** | Low/Medium | rerun compile with `FITMACROS_KEEP_NATIVE_COMPILE_TEMP=1` and capture the preservation log before deriving APK/app path | empty `NATIVE_DIR`, missing `app-debug.apk` |
| Android D8/deprecation/SDK-XML warnings trigger broad opportunistic upgrades | **Monitor only** | Medium/High | record warnings; do not change Java/Gradle/Google SDK/Amazon SDK unless a reproducible blocker is demonstrated | warning-only build still succeeds but a future session treats warnings as failed gate |


## 2026-09-13 full Phase 2A–2K implementation audit checkpoint

A cross-phase source/code audit has been completed on the accepted Phase 2K repository. Overall implementation rating: **8.8/10**. `npm run migration:phase2a2k:source:validate` passes. The audit confirms real Expo/React Native ownership and real native product integration through Phase 2K, while also identifying the intentionally stale root dependency lock, missing current native/EAS/device evidence, pending Firebase deployment/provider configuration, secondary native repository parity questions and a stale native consent adapter status.

**Stop boundary:** do not begin Phase 2L until `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` has been executed far enough to establish a clean/understood dependency, build and runtime state. See `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md` and `evidence/audit/phase2a2k-full-implementation-audit-2026-09-13.json`.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## 2026-09-13 Phase 2G native chart risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| SVG renderer misses frame-time target on long Insights ranges | Medium until device profiling | High | shared renderer contract, UI-thread crosshair, index-change-only React updates, preserve ability to swap renderer if measured need emerges | sustained scrub/frame drops or memory growth on 1Y/custom ranges | 2G/performance QA |
| Web/native numerical chart drift | Low/Medium | High | shared engine payloads + shared presentation/scale contract; no formula ownership in renderer | same dataset produces different domains/targets/series meaning | 2G/parity |
| Chart gestures fight vertical list scrolling | Medium until device QA | High | horizontal activation + vertical fail offsets; one vertical list owner remains authoritative | vertical scroll stalls while starting on chart | 2G/device QA |
| Chart meaning becomes color-only/inaccessible | Low/Medium | High | textual card summaries, adjustable accessibility actions, point-level accessible values, progressbar semantics | VoiceOver/TalkBack cannot inspect values independently of color/dragging | 2G/accessibility |
| `react-native-svg` dependency/build incompatibility | Medium until reconciliation | High | pin Expo-compatible version, regenerate lock from accepted package.json, clean CNG/native build before release | install/Doctor/prebuild/native compile failure | 2G/validation |
| Native chart dependency treated as OTA-only | Medium until release validation | Critical | classify Phase 2G as fresh-binary change | EAS Update targets a binary built before `react-native-svg` source dependency | 2G/release |

## Phase 2H camera/scanner risks — 2026-09-13

| Risk | Severity | Current mitigation | Closure evidence |
| --- | --- | --- | --- |
| native camera lifecycle differs across iOS/Android hardware | High | `CameraView` is mounted only while scanner is open/app active; AppState refreshes permission; mount errors remain recoverable | real-device background/foreground, interruption, rotation and unavailable-camera QA |
| permanently denied camera permission traps the user | Medium | contextual first request, retry when allowed, explicit OS Settings action when prompt cannot be shown again | iOS/Android denied/settings-return QA |
| duplicate barcode frames create duplicate provider calls | Medium | last-barcode + busy/pending guards and request-generation cancellation | real-package continuous-camera QA |
| meal photo exceeds provider/server payload | Medium | iterative native JPEG resize/compression under server threshold before estimate/save | representative iOS/Android photo-size QA |
| browser security weakened to support native scanner Functions | High | only explicitly identified originless native requests bypass browser Origin; Firebase bearer auth, UID ownership, validation, quotas/rate limits remain required | Functions tests + deployed endpoint verification |
| scanner/image source exists but backend is not deployed | High | docs/release matrix mark Firebase Functions deployment REQUIRED; no runtime claim until deployed | tested Firebase deployment + post-deploy smoke |
| camera native dependency/config shipped through incompatible OTA | High | release planner/native docs require fresh binary after dependency reconciliation | clean CNG + development/EAS build evidence |
| platform scanner result drifts from web product semantics | Medium | shared `scannerProcessingContract` and `buildMealFormFromScannerResult` used by both platform paths | focused tests + equivalent-result fixture QA |
## Phase 2B native auth/link additions — 2026-09-12

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Android Google sign-in activated before real signing OAuth registration | Medium | High | provider availability is fail-closed until Firebase config contains the real Android OAuth client/certificate registration; never guess fingerprints | Google button appears enabled with no valid signing OAuth client | 2B |
| Preview/production accidentally reuse development Firebase clients | Low | High | variant-scoped config leaves those files unset until proper registrations exist | preview/production references `config/firebase/development` | 2B |
| Native auth mechanics leak into UI/shared business layers | Low | High | RNFirebase/provider SDKs stay in `AuthService.native`; session/UI consume provider-neutral contracts | screen/store imports RNFirebase/provider SDK directly | 2B onward |
| Universal/App Links are claimed complete without real signing-derived association files | Medium | High | generator requires real Team ID / SHA-256 inputs and rejects placeholders; deployment/device verification remains an external gate | placeholder AASA/assetlinks content or unverified domain association | 2B |
| Native magic-link endpoint weakens public submission origin protection | Low/Medium | High | only explicit iOS/Android payloads may omit browser Origin; existing rate-limit/security path remains authoritative | generic originless web request is accepted | 2B |


Likelihood and impact are qualitative: Low / Medium / High / Critical impact where appropriate.

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Product behavior drift | High | High | Route/feature parity matrix, current code/tests as reference, small checkpoints | User action produces different data/state/result without approved change | All Phase 1 |
| Visual drift | High | High | Phase 1E typed tokens mirror approved legacy roles; preserve legacy UI as reference, compare key viewports during feature migration, use shared primitives first, classify intentional differences | Universal primitive/token values drift from legacy roles or migrated layout hierarchy/spacing/typography changes without platform need | Phase 1E through feature migration |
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
| Chart migration | Medium until device profiling | High | Shared chart/presentation model, retain Recharts.web, Phase 2G SVG native renderer behind replaceable contract | native performance/accessibility poor or numbers diverge | Phase 2G source implemented; runtime QA open |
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

## Validation-harness proportionality — 2026-09-08

| Risk | State | Severity | Mitigation | Warning sign | Gate |
| --- | --- | --- | --- | --- | --- |
| Recursive validators repeatedly rebuild/retest accepted phases and create apparent hangs | Mitigated | Medium/High | phase-local gates plus one linear Phase 1J final gate; one TypeScript/native/web build execution per final run | Phase 1J output re-enters Phase 1I→1H→1G→1F→1E or exports web multiple times | Phase 1F–1J |
| Static-content validator blocks on exact marketing-copy adjacency rather than crawler-visible content | Mitigated | Medium | inspect normalized visible text inside exported `<main>` and retain article title/excerpt checks; reject placeholders/empty main instead of style markup | harmless title accent/span split fails a public route while real static content exists | Phase 1G |
| Stale mocks are mistaken for production auth regressions | Mitigated | Medium | mocks must cover the current AuthService dependency surface; fix fixture contracts without changing production auth behavior | suite fails during module setup with a missing mocked export while executed auth tests otherwise pass | Phase 1H |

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
| Client environment mapping exposes server-only configuration | Low/Medium | Critical | explicit VITE→EXPO_PUBLIC allowlist, synchronized client alias validation, shared runtime reader, server-only denylist, and independent `functions/.env` ownership; values never copied into source/docs | Paddle/Resend/webhook/allowlist/server credential appears under `EXPO_PUBLIC_*` | Phase 1D onward |
| Vite-only environment access leaks into Expo static/native runtime | Low after 2026-09-08 hardening | High | `readClientEnvironment()` is the sole Vite/Expo bridge; source validator rejects direct `import.meta` access elsewhere and checks `.env` alias parity | Expo static render fails on `VITE_*`, provider config disappears after hydration, or new source reads `import.meta.env` directly | Phase 1D through Phase 1J/cutover |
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
| Public-folder copy/export instability or partial workspace upload drops binary assets | Medium | High | Validate registry-to-disk parity, recursively verify repository public files are non-empty/readable, let the real Expo static export prove production copying, and package complete repo ZIPs | public-tree validation or Expo export fails for a referenced public file even though registry metadata exists | 1B.6 through Phase 1G/1F validation |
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

## Phase 1E checkpoint additions — 2026-09-07

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Typed universal tokens become a competing redesign system | Medium | High | keep legacy CSS token values/roles as migration reference; Phase 1E validator cross-checks key approved values; screen migration remains separate | token names/values are changed for aesthetic cleanup rather than parity or a universal screen ignores approved roles | Phase 1E through cutover |
| Universal primitives silently duplicate business/feature logic | Medium | High | primitives own presentation/accessibility only; Brain/domain/data/store decisions remain in their existing layers | Button/Input/Card/Row begins calculating targets, entitlement, mutation payloads or feature-specific state | Phase 1E onward |
| Web/native control semantics are forced into one weak implementation | Medium | High | use `.web`/`.native` specialization where required; semantic web Select and native/universal picker shell are explicit examples | native source imports DOM/browser APIs or web source imports native-only runtime/provider modules | Phase 1E onward |
| Composer migration recreates obsolete WebView hacks | Medium | High | shared ComposerContent + separate presentation shells; preserve legacy BottomComposer as reference; defer native gesture/keyboard hardening to Phase 2 | universal/native composer imports visualViewport, DOM scroll transforms or Capacitor keyboard behavior | Phase 1E / Phase 2 |
| Accessibility defaults are assumed to replace migrated-screen QA | Medium | Medium/High | primitives provide baseline roles/state/touch targets/labels, but each migrated screen still requires focus/dynamic-text/keyboard and later VoiceOver/TalkBack validation | a route is declared accessible solely because it uses a shared primitive | Phase 1E through Phase 2 |


## Phase 1F checkpoint additions — 2026-09-07

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Expo route contract drifts from still-live legacy URLs | Medium | High | typed universal path contract plus source validator cross-check against legacy route manifest/runtime paths; keep production Vite routing authoritative until cutover | path renamed/added in one runtime without parity-ledger reconciliation | Phase 1F through cutover |
| Protected/auth/onboarding route becomes indexable in Expo static output | Low/Medium | High | route contract marks all non-public-canonical paths noindex; preview Vercel headers checked; formal Phase 1F gate runs real Expo static export validation | protected route emits canonical/index robots or loses X-Robots noindex header | Phase 1F/1G |
| Historical `/more` header is mistaken for a canonical route | Medium | Medium | validator explicitly rejects `/more` route creation while preserving the existing header; actual legacy route resolution remains authority | new `src/app/**/more.tsx` appears without verified runtime route ownership | Phase 1F |
| Deep-link work prematurely couples route contract to native providers | Medium | High | Phase 1F deep-link intent is pure pathname mapping; provider schemes/universal links/App Links remain Phase 2 | `expo-linking`, browser globals or provider callbacks appear in shared route-intent source | Phase 1F/Phase 2 |
| Global Expo head bypasses consent by bootstrapping analytics/ads unconditionally | Low/Medium | High | `+html.tsx` preserves static verification/global tags only; source validator rejects unconditional AdSense/gtag runtime script URLs; provider initialization remains Phase 1J | provider script URL added directly to `+html.tsx` without consent-aware adapter ownership | Phase 1F/1J |

## Phase 1G checkpoint additions — 2026-09-07

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Static Expo public output loses meaningful crawler-visible content | Medium | High | real `(public)` renderer plus post-export sentinel checks for all 17 static public routes and every article title/excerpt | exported HTML contains only placeholder/shell text or requires hydration for primary route copy | Phase 1G through cutover |
| Public visual parity drifts while moving from legacy screen composition | Medium | High | reuse existing public CSS/classes/navigation/content owners; no token redesign; retain later responsive screenshot comparison before cutover | new public renderer invents parallel colors/spacing/layout or obvious desktop/mobile hierarchy diverges | Phase 1G through cutover |
| Later provider/session work is pulled into Phase 1G to fake full parity | Medium | High | source validator rejects auth/store/Firebase/Turnstile/Paddle/AdSense/analytics provider imports; Contact/auth-aware chrome/consent controls are explicitly deferred | public renderer imports provider SDKs or claims Contact/session/billing/ads runtime parity before Phase 1H/1J | Phase 1G/1H/1J |
| PWA update/cache behavior regresses on Expo output paths | Medium | High | source/export validation covers `/_expo/static/`, legacy `/assets/`, network-only provider paths, bounded cache, content-type checks, explicit worker activation and controlled offline fallback | Firebase/provider response becomes cacheable, script request receives HTML, forced reload loop appears, or Expo assets are not recognized | Phase 1G through cutover |
| Root SEO/PWA assets move or disappear during Expo static export | Low/Medium | High | exact source inventory plus post-export checks for ads.txt/robots/sitemap/manifest/sw/offline; keep `public/**` root ownership | required file missing under `dist/` root or URL changes from existing production contract | Phase 1G through cutover |
| Preview Vercel headers/rewrites diverge from production reference | Medium | High | Phase 1G validator compares preview header prefix to current `vercel.json` and requires Firebase auth-helper rewrite; production config remains untouched | noindex/security header disappears or `/__/auth/*` no longer maps to Firebase helper | Phase 1G/1H/1M |
| Phase 1F placeholder guards block legitimate Phase 1G work or become over-broad | Medium | Medium | evolve existing validators to allow only `src/features/public/universal/**` from `(public)` while keeping auth/onboarding/protected feature imports blocked | validator either rejects authorized public migration or accidentally permits later feature imports across all route groups | Phase 1G onward |



## 2026-09-09 public/auth presentation regression additions

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Public theme scope accidentally inherits authenticated/root theme semantics | Low after correction | High | own public palette/button/form/type aliases in `publicTheme.web.css`; keep authenticated theme/accent at document ownership | secondary auth controls become near-invisible when root/authenticated theme differs | Phase 1G/1H through cutover |
| Shared SVG gradient id collides or fails across Expo static/hydrated brand instances | Low after correction | Medium | generate a stable per-instance React `useId()` gradient id and validate the shared brand source | public header keeps wordmark spacing but the gradient mark disappears | Phase 1G through cutover |
| Expo Google popup handoff remains active after successful auth/profile bootstrap | Low after correction | High | clear `authLoginHandoffActive` in `AuthSessionProvider.web.tsx` once user/auth/profile readiness is known, matching the former legacy lifecycle | Google popup closes but `/login` spinner never resolves until refresh | Phase 1H through cutover |
| Protected Expo web loses authenticated document theme/accent side effects when bypassing legacy `App.jsx` | Low after correction | High | `WebPlatformBootstrap.web.tsx` owns authenticated root `data-theme`, preference and accent synchronization while public chrome remains independently themed | protected nav/cards/controls use wrong contrast/accent or appear visually broken after Expo routing | Phase 1I corrective completion |

## Phase 1H checkpoint additions — 2026-09-07

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Web and native session models drift into separate product logic | Medium | High | one `AuthSessionContext` + deterministic `authSessionModel`; provider mechanics stay behind AuthService adapters | route/UI starts deriving its own onboarding/auth state or imports provider SDK directly | Phase 1H through Phase 2 |
| Migrated Expo auth creates a second Firebase identity/session authority | Low/Medium | Critical | preserve existing Firebase JS Auth + authStore on web; no UID remap/account migration; native provider activation remains deferred | new user IDs/session persistence are created outside Firebase Auth or web no longer reads existing users | Phase 1H |
| Startup routing reintroduces duplicate/fake loaders or sends degraded profile reads back to onboarding | Medium | High | central route gate preserves text-free current loader and authenticated degraded-read fallback; focused tests lock decisions | visible duplicate loader copy appears, refresh flashes login/onboarding, or bootstrap failure forces onboarding | Phase 1H/1I |
| Native auth packages are activated before configuration/provider work is ready | Medium | High | native AuthService remains pending/fail-closed and RNFirebase auth packages stay uninstalled until Phase 2 | native bundle starts initializing RNFirebase/provider config or claims Google/Apple/deep-link sign-in complete | Phase 1H/Phase 2 |
| Public chrome bypasses shared session owner | Low/Medium | Medium | Expo public chrome consumes `useAuthSession`; validator rejects direct `useAuthStore` coupling | public header imports legacy store/provider SDK or guest/auth CTA behavior diverges | Phase 1H onward |


## Phase 1I checkpoint additions — 2026-09-07

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Transitional web parity bridge becomes an undocumented permanent second architecture | Medium | High | ADR documents bridge purpose/retirement boundary; keep it `.web`-only; production cutover/retirement remains Phase 1M | native imports legacy runtime, new business logic is added to bridge, or future session treats it as final cross-platform UI | Phase 1I–1M |
| Protected sibling navigation repeatedly reruns bootstrap/warmup | Medium | High | persistent `(protected)`/`(onboarding)` `.web` layouts own one `AuthenticatedFeatureRuntime`; validator rejects Slot-owned remount model for web | tab URL changes recreate bootstrap loaders/data loads or session warmup every navigation | Phase 1I |
| Native compile surface is mistaken for native feature parity or native build evidence | High | High | native copy and docs explicitly label compile surface; actual Xcode/Gradle/simulator/device/EAS evidence required separately | phase marked complete from source/prebuild only or native route lacks real feature behavior but is described as parity | Phase 1I/1L/2 |
| Route-store synchronization drifts from legacy canonical path/More context | Medium | High | reuse `appRouteByTab`, `getAppTabForPath`, `AUTHENTICATED_MORE_PATH_BY_SCREEN`; focused tests + source validator; never invent `/more` | browser Back/Forward changes wrong tab/context or More navigation lands in public chrome for authenticated users | Phase 1I through cutover |
| Onboarding completion leaves shared session gate on stale bootstrap profile | Medium | High | Phase 1I session provider prefers current-user live profile-store snapshot while preserving degraded-read semantics | successful onboarding save remains on `/onboarding`, redirects loop, or completed profile is ignored until re-login | Phase 1I |
| Web bridge accidentally initializes native providers or changes backend/billing contracts | Low/Medium | Critical | `.web` source guard rejects RNFirebase/Capacitor/native provider imports; exact existing Firebase/Functions/Paddle owners retained | web bundle imports native SDK or migration feature UI writes new Firestore/entitlement shapes | Phase 1I |

## Phase 1J checkpoint additions — 2026-09-07

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Browser provider leaks into native/universal bundle | Medium | Critical | explicit `.web` adapters/composition owner, native no-op/pending adapters, source guards for provider tokens/browser globals | native/universal source imports Paddle, AdSense, gtag, Turnstile, Sentry or `window`/`document` | Phase 1J through Phase 2 |
| GA4/AdSense initialize before consent | Low/Medium | High | explicit consent-aware analytics initializer; AdSense retains current consent/runtime gates; `+html.tsx` rejects unconditional runtime scripts | provider request/script occurs before relevant consent gate | Phase 1J through cutover |
| Adapter migration changes billing/ads product semantics | Low/Medium | Critical | delegate to existing Paddle/ADS owners, preserve entitlement/placement/runtime policy contracts, focused regression tests | price ID, entitlement write, provider environment, Premium suppression or ADS rollout behavior changes | Phase 1J |
| Turnstile migration changes public submission security contract | Low/Medium | High | reuse current Contact/Feedback/PublicBotProtection and Functions submission API; web adapter wraps current Turnstile owner | submission bypasses token, Functions request shape changes, or native starts browser challenge code | Phase 1J |
| Observability transport becomes coupled to browser Sentry | Medium | High | provider-neutral configured sink; Sentry only in `ObservabilityService.web`; shared env/version identity remains centralized | shared transport imports Sentry or native bundle references browser Sentry CDN/global | Phase 1J/Phase 2 |
| Transitional web integration owner becomes production cutover by accident | Low/Medium | High | keep `vercel.json`/Vite production ownership unchanged; Phase 1K/1M remain separate gates | Expo build config replaces production deployment or Vite/provider bootstrap is removed during Phase 1J | Phase 1J–1M |

## 2026-09-08 — Validation harness process/isolation risk

- **Risk:** deeply nested `npm run` validation trees can fail to return in StackBlitz after all child checks have printed PASS, and a single shared Vitest fork can leak Firebase module state between unrelated suites.
- **Mitigation:** final Phase 1J validation is owned by one Node runner that spawns leaf tools directly; Phase 1I real-Firebase Onboarding/History suites run in fresh Vitest processes; stale provider mocks are kept aligned with the platform adapter contract.
- **Acceptance effect:** shell orchestration hangs and suite-setup mock/isolation defects are diagnosed as harness failures. They do not override independently completed source/test/build evidence unless an application assertion actually fails.

## Phase 1K checkpoint additions — 2026-09-08

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Expo release-pipeline work accidentally cuts production from Vite before parity approval | Low/Medium | Critical | keep active `vercel.json` and generic legacy `build` production-owned; use `vercel.expo-preview.json` + `web:build` for migration output; Phase 1M owns promotion | production Vercel config gains Expo `dist` ownership before cutover rehearsal/approval | Phase 1K–1M |
| Release planner applies obsolete Capacitor assumptions or misses Expo/EAS/native scope | Medium | High | planner classifies Vercel, Firebase, native validation/build, EAS Update candidate, dependency install and no-deploy work; smoke scenarios lock the categories | planner recommends Capacitor sync, auto-publishes OTA, or treats app-config/native-dependency work as JS-only | Phase 1K onward |
| CNG handoff ZIP includes generated native/build artifacts or drops repo-owned config/env | Low/Medium | High | `repo:zip-local` excludes generated/transient roots and preserves source/config/docs/env/.git when present; repo-hygiene checks root `ios`/`android` absence | handoff contains generated native roots/node_modules/dist or is missing app config/env/lockfile | Phase 1K onward |
| Validation harness becomes a parallel project and blocks migration on non-product artifacts | Medium | High | normal `validate` is a small deterministic Phase 1K+TypeScript gate; focused phase tests are small; broad suites/export/native checks are explicit diagnostics | accepted phases are recursively replayed, exact copy/env literals fail gates, or runner contamination is treated as product breakage | Phase 1K onward |
| Nested npm release/build scripts hang after substantive child checks complete | Medium in StackBlitz | Medium/High | repo-owned `build-expo-web.mjs` and Phase 1K validator invoke leaf tools directly; avoid npm-within-npm orchestration for primary gates | command prints final child PASS but parent does not return or repeats the same export/checks | Phase 1K onward |

## Phase 1L checkpoint additions — 2026-09-08

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Web-first work silently breaks native compilation | Medium | High | Phase 1L doctor/CNG/Xcode/Gradle evidence at milestone triggers; release planner calls out native validation/build scope | a shared/native dependency or config change lands without native-capable evidence | Phase 1L onward |
| Source/prebuild success is mistaken for real native compile/launch proof | High | High | structured Phase 1L evidence ledger separates source, Doctor, CNG, iOS compile, Android compile and route-launch states | phase is called complete while Xcode/Gradle or simulator/emulator rows are still pending | Phase 1L |
| Native validation becomes another oversized blocker | Medium | High | normal Phase 1L validation is dependency-free and non-recursive; expensive checks run only at the master-plan trigger that makes them relevant | docs/test/web-only work causes Doctor/Xcode/Gradle reruns or unavailable SDK/network is treated as a product defect | Phase 1L onward |
| Native compile helper pollutes repository-owned CNG state | Low | High | compile helpers use temporary workspaces and delete them by default; root `ios/`/`android/` remain ignored | generated native roots appear in handoff or persistent fixes are made directly inside generated projects | Phase 1L onward |
| Protected-route smoke is overinterpreted as native feature parity | Medium | High | smoke requirement is limited to route/auth-boundary/import/runtime viability; native provider/UI parity remains Phase 2 | `/today` launch evidence is used to claim finished native Today/auth/provider UX | Phase 1L/2 |

## Phase 1M pre-cutover and retirement risks — 2026-09-08

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Implementation parity is mistaken for production cutover evidence | Medium | Critical | parity ledger separates `webDisposition` from `cutoverEvidence`; cutover evidence ledger keeps runtime gates independent | handoff says route/integration parity means preview/live production has already been verified | 1M |
| Expo candidate is promoted before explicit approval | Low | Critical | active `vercel.json` remains legacy-owned; Phase 1M source guard requires that state while approval is pending; cutover gate requires explicit approval evidence | `vercel.json` changes to Expo candidate or live Vite ownership disappears during pre-cutover work | 1M |
| Production headers/auth helper drift between legacy and Expo Vercel configs | Low/Medium | High | source guard compares every active production header surface semantically and requires `/__/auth/(.*)` rewrite | CSP/security/noindex/auth-helper behavior differs on candidate | 1M |
| Giant release validator recreates harness delays/false blockers | Medium | High | routine source gate + deterministic focused regression only; web/provider/account/PWA/native evidence runs by concern at cutover time | normal validation starts rebuilding prior phases, invoking native toolchains or requiring external providers | 1M |
| Rollback is assumed rather than rehearsed | Low/Medium | Critical | local exact-byte config rehearsal plus production-like preview rollback rehearsal before promotion | candidate can be promoted but exact legacy config/checkpoint recovery has not been demonstrated | 1M |
| Vite/Capacitor is retired before Expo production stability | Low | Critical | `LEGACY-RETIREMENT-MANIFEST.md` stays blocked until post-cutover monitoring is stable | dependencies/bootstrap/config/scripts removed during pre-cutover or immediately at promotion | 1M |
| Phase 1 exits without real native development-build viability | Medium | High | carry pending Phase 1L iOS/Android compile + representative route launch evidence into Phase 1M hard exit | source/prebuild evidence is relabeled as Xcode/Gradle/device proof | 1M hard exit |

## Phase 1M approved-cutover risks — 2026-09-09

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Legacy validator blocks Expo production build after approval | Low after correction | High | deployment-aware public-content/release validators; active Expo config no longer required to retain `.html` rewrites or SPA fallback | Vercel build fails on `/home.html`, explicit article rewrite, or SPA fallback assertions | 1M cutover |
| Existing Vercel client env names are unavailable to Expo export | Low/Medium | High | build-time allowlisted VITE→EXPO_PUBLIC bridge sourced from `CLIENT_ENVIRONMENT_MAP`; explicit EXPO_PUBLIC values win; server-only keys excluded | Expo web starts with missing Firebase/Paddle/Turnstile/observability client config | 1M cutover |
| Direct production cutover lacks separate preview evidence | Accepted by user | High | focused 92-test/typecheck/export evidence already passed; exact rollback config preserved; short live smoke immediately after Ready | production deployment reaches Ready but public/auth/protected/PWA smoke fails | 1M cutover |
| Legacy rollback path is lost before stability | Low | Critical | preserve `vercel.legacy.json`, Vite bootstrap, Capacitor config/dependencies and Git history until stable production verification | rollback files/dependencies removed before observation window is complete | 1M |

## 2026-09-09 Expo web root-layout runtime risk

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Expo static HTML exists but React Navigation/RNW root collapses to a blank browser viewport | Confirmed | Critical | keep `ScrollViewStyleReset` in `src/app/+html.tsx`; source validator requires the reset; redeploy and verify normal + Incognito rendering before cutover evidence advances | crawler/page source contains full content and assets load, but browser shows only background with no actionable console error | Phase 1G/1M |

## 2026-09-10 protected navigation/auth transition corrective risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Expo Router and legacy tab state compete for route ownership | Confirmed before correction | High | Expo Router initiates canonical navigation; legacy state mirrors pathname one-way through `useLegacyProtectedRouteSync.web.ts`; shared UI calls `ProtectedNavigationContext` | tapping History/Quick Log/etc. shows loader then returns to `/today`, URL and active screen disagree, or sync effect calls `router.push` from observed store state | Phase 1 corrective |
| Provider login displays duplicate startup loaders | Confirmed before correction | Medium/High | keep `/login` mounted while `authLoginHandoffActive`; protected runtime owns the one real post-auth bootstrap loader | popup closes, a generic centered spinner appears on public login chrome, then a second startup loader appears | Phase 1H corrective |
| Legacy-store fallback accidentally becomes forward navigation authority again | Low/Medium | High | source validator requires Expo-aware protected navigation bridge on shared nav owners and forbids the old bidirectional hydration loop | new forward Expo component calls only `setActiveTab` for canonical route changes without the protected navigation bridge | Phase 1 corrective |

## 2026-09-10 protected navigation perceived-speed corrective risks

| Risk | State | Severity | Mitigation | Regression signal | Gate |
| --- | --- | --- | --- | --- | --- |
| Full-screen startup loader returns during normal sibling navigation | Corrected in source | High | remember the completed bootstrap against the authenticated user object and gate `CenteredLoader` to the first protected startup only | tapping a bottom/top/More route replaces the whole app with a spinner after the app is already open | Phase 1I corrective |
| Screen skeleton becomes a mandatory animation even when content is already ready | Corrected in source | Medium/High | remove the 140 ms settle timer; show first-screen skeleton only while actual readiness/module state is unresolved | warm route still pauses on a skeleton for a fixed minimum time | Phase 1I corrective |
| Bottom-nav fade is silently restored by historical PWA spacing assumptions | Corrected in source | Medium | remove fade/mask tokens and assert their absence while retaining content clearance | scrolling rows fade/disappear as they enter the fixed bottom-nav zone | Phase 1 web parity |

## 2026-09-10 Expo-only forward-runtime corrective risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| A future session restores Vite/Capacitor/`src/legacy-app` into the forward repo because older migration evidence mentions them | Medium | Critical | `expo:forward:validate` requires their absence; this register, status, retirement manifest and ADR mark older dual-runtime statements historical; rollback stays external | forward repo regains Vite app bootstrap, Capacitor runtime packages or AuthenticatedShell/AppShell ownership | Phase 1 corrective |
| External rollback artifact is lost or confused with the active forward repo | Low/Medium | Critical | preserve the checksum-recorded frozen rollback artifact and its StackBlitz build proof in `LEGACY-ROLLBACK-REPOSITORY.md`; never deploy it as normal forward development | rollback artifact cannot be located or is committed over active Expo source | Phase 1M |
| Expo ownership is mistaken for complete RN/RNW feature parity | High | High | keep Phase 1 open until protected web feature bodies are shared RN/RNW and native protected routes are real feature screens with hard-exit evidence | handoff declares Phase 1 complete solely because Vite/Capacitor are absent | Phase 1I/1M |
| Source validators pass while stateful authenticated web behavior regresses | Confirmed previously | High | require focused cross-route runtime/visual verification in addition to source tests, including navigation, More/anchored overlays, startup and public/auth transitions | build/source checks pass but live navigation/layout/perceived speed differs from reference | Phase 1 corrective |

## 2026-09-10 Phase 2A native identity/build/signing risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Development/preview build collides with production install identity | Low after configuration | High | distinct `.dev` / `.preview` bundle/package identifiers, display names and URL schemes; production remains `app.fitmacros.app` | installing an internal build overwrites production or provider callbacks land in the wrong app | 2A |
| Signing secrets leak into repository/ZIP | Low after hardening | Critical | `credentialsSource: remote`; ignore `credentials.json`, keystores, `.p8`, `.p12`, provisioning profiles; source validator scans for committed signing material | key/certificate/provisioning file appears in source or handoff ZIP | 2A onward |
| EAS Update later crosses an incompatible native runtime | Medium | Critical | `runtimeVersion` uses `appVersion`; build profiles own development/preview/production channels before update activation; no OTA activation in Phase 2A | update channel receives JS expecting native code not present in the installed binary | 2A / later update work |
| Repository config is mistaken for real native build/signing evidence | Medium | High | Phase 2A evidence ledger keeps source, Doctor, CNG, EAS credentials, compile, build and launch states separate | phase is called fully closed without an actual iOS and Android development build/launch | 2A gate |
| Existing external store/provider identity conflicts with initial native version/build seed | Low/Unknown | High | production identifier is preserved; EAS remote build-number ownership; verify App Store/Play records before production build/submission and adjust version only with evidence | store rejects version/build because an external record already has a higher release/build number | 2A / 2M |
| Metro/web export success masks strict-TypeScript contract failures | Confirmed on 2026-09-11 baseline | High | retain strict `expo:typecheck`; use shared CSS declarations and typed shared/navigation contracts rather than casts/suppressions; require aggregate Phase 2A validation before EAS | web export passes while `tsc --noEmit` fails | 2A gate |
| Expo SDK patch drift or workspace Git state keeps Doctor red after source config looks correct | Confirmed on 2026-09-11 baseline | Medium/High | align only Expo-recommended SDK 57 patches; rerun `expo install --check`; inspect actual `.expo` tracking with Git rather than duplicating ignore rules; classify remote API failures separately | Doctor reports package mismatch or `.expo` warning after `.gitignore` already contains the rule | 2A gate |


## Phase 2C source checkpoint additions — 2026-09-12

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Invisible `(tabs)` route grouping accidentally changes canonical web/native URLs | Low after source audit | High | keep group names absent from `routeContract`; update route validators to point at grouped files while asserting the same canonical paths | `/today` becomes `/(tabs)/today`, static export changes URL, or SEO manifest diverges | Phase 2C |
| Native primary-tab switching recreates screens and loses state/scroll | Medium until device QA | High | navigator owns tab state; `lazy`, `freezeOnBlur`, `popToTopOnBlur: false`; no Zustand/activeTab routing bridge | revisiting a tab reconstructs its local state or resets scroll unexpectedly | Phase 2C/2E |
| Secondary protected screens are modeled as hidden tabs instead of stack destinations | Low after source audit | Medium/High | keep Profile/Premium/etc. as siblings of `(tabs)` in native protected Stack | back gesture/tab bar semantics become inconsistent on secondary screens | Phase 2C |
| Auth-required deep link loses requested protected destination and falls back to Today | Low after source implementation | High | native auth boundary carries only canonical protected `returnTo` paths through login/onboarding using shared route-intent validation | external `/history` or `/profile` link signs in then opens `/today` | Phase 2C |
| Phase 2C introduces a second link listener competing with Expo Router or Phase 2B email-link handling | Low after source audit | High | ordinary links remain Expo Router-owned; Phase 2C uses route params only; source validator rejects `linksService` ownership in the native auth boundary | duplicate navigation, route bounce, or email-link/provider flow runs twice | Phase 2B/2C |
| Native safe-area/system-bar geometry differs from source assumptions | Medium until device QA | Medium/High | native navigator/safe-area primitives only; no browser fixed-nav math; defer visual acceptance to representative devices | content sits under notch/status bar or tab bar overlaps interactive content | Phase 2C/device QA |
| Deferred validation hides a TypeScript/native runtime integration defect | Medium | High | record source-only proof distinctly; keep `migration:phase2c:validate`, CNG, native builds and device QA pending for later substantial validation checkpoint | later dependency/native run exposes type/config/runtime failure | Phase 2C validation debt |

## Phase 2D source checkpoint additions — 2026-09-12

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Deferred dependency reconciliation hides a native-package or TypeScript incompatibility | Medium until deferred gate | High | package declarations stay authoritative; retain source validators now; later regenerate the root lock from accepted `package.json`, run strict TypeScript/Expo compatibility/CNG before treating Phase 2D as runtime-validated | install/typecheck/prebuild fails after accumulated source progress | Phase 2D validation debt |
| Full-panel sheet pan competes with long composer scrolling | Low after source implementation | High | pan recognizer is attached only to the dedicated drag handle; `ComposerContent.native.tsx` remains the sole vertical content scroll owner | vertical form scroll unexpectedly moves/dismisses the sheet | Phase 2D/device QA |
| Keyboard obscures lower native form/composer fields | Medium until device QA | High | one `KeyboardProvider`; shared Keyboard Controller `FormScrollView`; bounded composer height; no browser viewport math | focused lower field remains behind keyboard or creates dead scroll space | Phase 2D/device QA |
| Gesture completion produces deprecated-runtime warnings or JS-thread misuse | Low after code audit | Medium | Reanimated owns shared values/styles; React-side close is scheduled with `react-native-worklets` `scheduleOnRN`; source validator rejects `runOnJS` regression | deprecation warning, worklet exception, or close callback fails from UI runtime | Phase 2D |
| Android/iOS date-time controls drift into separate domain semantics | Low after abstraction | High | one `DateTimeField` contract and local date/time model; platform files only own presentation | same field produces different day/time value because one platform converts through UTC | Phase 2D |
| Android keyboard resize, rotation or hardware keyboard differs from source assumptions | Medium until device QA | Medium/High | use native keyboard controller + current window dimensions; keep these cases explicitly pending for physical/simulator validation | overlap/jump/dead inset after rotate, hardware keyboard connect, or IME resize | Phase 2D/device QA |
| Phase 2D dependency additions are mistaken for an EAS Update-only change | Medium | Critical | release planner/native docs classify native dependency additions as requiring new native binaries; no OTA-only claim | JS update references native modules absent from installed binary | Phase 2D/release |

## 2026-09-12 Phase 2E native lists/scrolling risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Native feature screens recreate nested browser-style vertical scrollers | Low after source implementation | High | shared `VirtualizedScreenList` / `VirtualizedHistoryList`; one primary screen owner; History uses one SectionList | a History day card or protected feature body adds its own vertical ScrollView/list inside the main vertical list | 2E |
| Render-profile defaults are treated as proven optimization | Medium | Medium/High | docs/evidence label profiles conservative source defaults; tune only from representative device evidence | values are increased/decreased to “improve performance” without frame-time/memory measurements | 2E/device QA |
| Fixed-row optimization is applied to dynamic content | Low/Medium | High | `createFixedItemLayout()` is opt-in only; no default row height is guessed | clipped/jumping scroll, wrong scroll-to-index offsets, or variable content overlaps | 2E |
| FlashList is added as a premature dependency | Low after source implementation | Medium/High | no dependency/import in Phase 2E; require measured material benefit plus maintainability review | package adds `@shopify/flash-list` before representative iOS/Android profiling | 2E |
| Tab switching remounts lists and loses scroll position | Medium until device proof | High | preserve Phase 2C `lazy`, `freezeOnBlur`, `popToTopOnBlur: false`; keep list state navigator-owned | Today/History returns to top or rebuilds rows after tab switches | 2C/2E device QA |
| Large History/log datasets exhaust JS/UI resources | Medium until profiling | High | FlatList/SectionList bounded batching/windowing; no nested lists; profile realistic high-volume data on recent iPhone and lower/mid Android | recurring frame drops, long blank areas, memory growth or OOM during long sessions | 2E/device QA |
## 2026-09-12 Phase 2A–2E native feature-integration corrective risks

| Risk | Current severity | Impact | Mitigation / current source control | Warning sign | Owner |
| --- | --- | --- | --- | --- | --- |
| Native infrastructure exists but core routes regress to migration placeholders | Low after corrective source pass | High | corrective validator requires real route owners and actual Phase 2D/2E primitive consumers | core route imports `AuthenticatedFeatureRouteScreen` or specialized list/composer has no product consumer | Phase 2 integration |
| Native repository layer diverges from shared schema/domain rules | Medium | High | reuse shared sanitizers/schema compatibility/security contracts; keep provider code in `.native.ts`; preserve store/domain ownership | native screen starts writing Firestore shapes directly or duplicates formulas | Phase 2 data |
| Originless native HTTPS support weakens browser protection | Low/Medium | Critical | allow missing Origin only on explicitly opted-in endpoints that immediately require Firebase bearer auth; browser Origin allowlist remains active; feedback native path authenticated + rate-limited | public endpoint or unauthenticated request gains missing-Origin bypass | Firebase Functions |
| User-scoped Zustand state survives logout/account switch | Low after corrective source pass | High | `NativeProductRuntime` clears Profile/Target/Templates/Daily Log/Weight/Program Phase/Billing state before each UID hydration and on cleanup | account B briefly sees account A cached product state | Native runtime |
| Corrective Functions source is assumed live before deployment | Medium until deployment | High | deployment requirement recorded in status/evidence; use repo-owned tested backend deployment workflow | native mutations fail because production Function still rejects missing Origin | Release/Firebase |
| Native feature UI is treated as device-proven because source integration passes | Medium | High | retain all dependency/CNG/build/device/performance/accessibility rows as pending | docs relabel source PASS as native/device PASS | Validation |

## 2026-09-13 Phase 2F native animation/touch/haptics risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| Native motion becomes feature-local and inconsistent | Low after source implementation | Medium/High | shared `Pressable.native.tsx`, motion profiles and composer owner; source validator rejects core contract drift | screens add private scale/opacity loops or duplicate composer entrance logic | 2F |
| Per-frame React state creates gesture/press jank | Low after source implementation | High | Reanimated shared values own scale/opacity/translation; React state is not used for animation frames | repeated state updates from pan/animation progress or JS-thread frame loops | 2F/performance |
| Haptics become decorative/noisy or fire before failed async actions | Low/Medium | Medium | haptics are explicit semantic intents; selection feedback is limited to selection surfaces and success feedback fires after successful product operations | every button vibrates or failed save/log still emits success | 2F/device QA |
| Unsupported haptic hardware/settings blocks product behavior | Low | High | haptic adapter catches provider failures and never gates the underlying product action | action rejects because haptic call fails | 2F |
| Composer drag cancellation leaves sheet partially displaced | Low after source implementation | High | cancel in-flight translation on begin; finalize cancellation springs to rest; handle-only recognizer preserves scroll arbitration | interrupted gesture leaves panel between states or content scroll fights dismissal | 2D/2F device QA |
| Reduced-motion users still receive transform/fade motion | Medium until device QA | High | system `ReducedMotionConfig` plus per-animation `ReduceMotion.System`; visual state remains readable without motion | OS Reduce Motion enabled but native controls/composer still animate | 2F accessibility |
| `expo-haptics` is treated as JS-only/OTA-safe against an old binary | Medium until validation/release | Critical | release docs classify it as a native dependency; regenerate lock/install and build a fresh native binary | EAS Update references `expo-haptics` on a binary built before Phase 2F | 2F/release |
| Device-specific haptic/animation feel differs from source assumptions | Medium until real-device QA | Medium/High | keep source pass distinct from runtime acceptance; validate current iPhone plus representative lower/mid Android before release | feedback feels delayed/excessive or frame-time regresses on hardware | 2F device QA |


## 2026-09-13 Phase 2I native billing risks

| Risk | Likelihood | Impact | Mitigation | Trigger / warning sign | Phase |
| --- | --- | --- | --- | --- | --- |
| RevenueCat customer identity diverges from Firebase account identity | Low after source implementation | Critical | configure/log in with signed-in Firebase UID and reset identity on account transition; keep webhook UID resolution source-tested | RevenueCat customer uses an anonymous/random ID or purchase appears under another account | 2I/store QA |
| RevenueCat Test Store accidentally reaches production | Low after source implementation | Critical | production app variant disables Test Store fallback and requires platform public SDK key | production config reports `test_store` or starts purchases without production platform key | 2I/release |
| Store offering points at the wrong product | Low/Medium until dashboard QA | High | validate offering, package IDs and underlying product IDs before enabling native purchase button | monthly/annual package resolves to unexpected store product | 2I/store dashboard |
| UI grants Premium before backend verification | Low after source implementation | Critical | native purchase/restore only refreshes Firestore billing snapshot; durable gating remains `users/{uid}/entitlements/premium` | feature unlock occurs from RevenueCat client result without verified backend entitlement | 2I/security |
| Android external verification cancels/interferes with purchase activity | Medium until device QA | High | Expo CNG plugin sets MainActivity `singleTop`; verify generated manifest and real Play Billing flows | returning from payment verification creates/cancels the wrong activity/purchase | 2I/Android QA |
| RevenueCat webhook configuration/delivery is incomplete | Medium until production setup | Critical | preserve authorized/idempotent webhook owner; verify dashboard auth, Firebase deployment and Firestore propagation before release | purchase succeeds in store but shared entitlement never updates | 2I/backend release |
| `react-native-purchases` is treated as OTA-safe against an old binary | Medium until validation/release | Critical | classify Phase 2I as native dependency/CNG change; regenerate lock and build fresh binary | EAS Update tries to execute SDK against binary built before Phase 2I | 2I/release |
| Deferred lock hides dependency incompatibility | Medium until reconciliation | High | regenerate root lock from accepted package.json and run strict/Expo/CNG/native gates before release | npm install/Expo doctor/prebuild reveals incompatible dependency graph | 2I/validation |

## 2026-09-14 — Phase 2 final-gate risks

| Risk | Severity | Current mitigation / closure criterion |
| --- | --- | --- |
| Source-complete state is mistaken for Phase 2M release acceptance | High | `migration:phase2m:release:gate` is fail-closed and reads the required machine-readable evidence ledger; Phase 2/2M docs remain explicitly OPEN until every required row passes. |
| Native E2E requires credentials and tempts introduction of a production auth bypass | High | Maestro authenticated flows require an already-signed-in development test account. Source validation rejects embedded credential/bypass markers. Closure requires real provider/session QA, not a test-only production shortcut. |
| Historical native compile evidence is reused after the `expo-image-picker` dependency change | High | Final evidence ledger requires fresh current CNG/native builds. Stage 6 compile results remain historical only. |
| Registry/network outage masks dependency-backed regressions | Medium | Current AI-container `npm ci` is recorded BLOCKED on `EAI_AGAIN`; no TypeScript/Vitest/build PASS is inferred. Workflow 2 must perform the clean install and full dependency-backed gates. |
| Manual/store/provider evidence drifts out of sync with source | High | The final evidence ledger owns explicit rows for auth/links, RevenueCat, notifications/observability, AdMob/privacy, EAS/signing, internal distribution and store privacy/metadata; final gate cannot pass while any row is not `passed`. |

