## 2026-09-15 Authenticated mobile UI/UX UI-1 through UI-10 — source implementation checkpoint

The approved Authenticated Mobile UI/UX Authoritative Master Plan v2.0 has now been implemented at source level across UI-1 through UI-10 in a separate working repository while the supplied pre-redesign repository remains frozen as the baseline. The updated native presentation adds semantic design roles and shared grouped/list/summary primitives, icon+label tabs with visible `Log` while preserving `/quick-log`, a single primary-header hierarchy, a settings-style More surface, and redesigned Today, Log, Meals, History, Insights, Projection, Profile, Notifications, Premium, account, feedback/install/handoff surfaces. Protected Brain/domain, RNFirebase/store/server authority, billing/ads ownership, native chart/scanner/composer infrastructure, and Expo Router topology remain unchanged.

A dedicated `npm run uiux:source:validate` gate protects the UI-1 through UI-10 source contracts, and the existing migration/source/hygiene gates remain required. This UI redesign does **not** relabel Phase 2M as passed: device/runtime, provider/store, EAS/signing/distribution, privacy/accessibility, and any still-pending external/Firebase release evidence remain OPEN/DEFERRED until separately executed. See `docs/updates/mobile/authenticated-mobile-uiux-ui1-ui10-2026-09-15.md` and the authoritative PDF stored beside it.

## 2026-09-14 Workflow 2 validation corrective — strict TypeScript + tracked `.DS_Store`

The first current Workflow 2 local-Mac replay installed dependencies successfully (`npm ci`: 972 packages) and `expo install --check` reported dependencies up to date. Aggregate Phase 2A–2M source validation and Expo-forward validation passed. Strict `npm run expo:typecheck` exposed 12 compile errors limited to two Increment 2 native files: account-deletion step state was inferred as the single literal `info`, and the native More menu lacked an explicit optional `danger` item field while using the unsupported `StyleSheet.absoluteFillObject` type surface. Those source issues are corrected in this checkpoint without changing behavior.

Repository hygiene separately failed because the GitHub-linked local repository still tracks a root `.DS_Store`. `.gitignore` already contains `.DS_Store`, and the clean handoff excludes the artifact. Workflow 2 must remove the tracked file once with `git rm -f .DS_Store`, then rerun hygiene. No Firebase deployment or Phase 2M release evidence is claimed from this corrective.

## 2026-09-14 Vercel dependency-install corrective — root lockfile canonicalized

Vercel production deployment reached `npm ci` and failed before build because its clean installer rejected the root lockfile as missing `expo-image-picker@57.0.17`. The accepted source already declared the dependency and contained a manually appended package record, but the lockfile was not in npm's canonical generated shape. The root lockfile has now been regenerated with npm's package-lock-only writer, with no dependency-version change. `npm ci --ignore-scripts --dry-run` succeeds against the corrected lockfile, and the aggregate Phase 2A–2M source, repository-hygiene and Expo-forward validators remain green. This is a deployment/install corrective only; Phase 2M native/runtime/provider/store evidence remains OPEN.

## 2026-09-14 Phase 2M source preparation — implementation-complete / validation-deferred checkpoint

Increment 3 source preparation is complete. A dedicated `migration:phase2m:source:validate` gate now chains the accepted Phase 2A–2L/Increment 2 source validators and verifies durable user-facing copy, active parity repositories, release-configuration fail-closed policy, release-checklist ownership and an explicitly OPEN Phase 2M evidence state.

The remaining user-facing migration copy was removed from the native public route, and the Expo not-found foundation placeholder was replaced with a normal fitmacros `Page not found` state and Home recovery action. Production RevenueCat remains blocked from Test Store fallback and requires platform public SDK keys; live AdMob remains explicit opt-in and requires App ID + unit ID.

This is the strongest honest Workflow 1 source checkpoint: **source preparation complete, runtime/release validation deferred**. A clean `npm ci --ignore-scripts` replay was attempted in this AI workspace but did not complete before the environment transport timeout; the partial `node_modules` tree was removed and no dependency-backed PASS is claimed. Phase 2M remains **OPEN**. Clean current CNG/native compile, simulator/device QA, accessibility, EAS/signing/links/provider/store/privacy/internal-testing evidence and any authorized Firebase deployment must be completed in Workflow 2. See `PHASE-2M-SOURCE-PREPARATION.md` and `evidence/phase2m/source-preparation.json`.

## 2026-09-14 Phase 2L completion Increment 2 — native first-release parity implemented

The user accepted Increment 1 and authorized the verified consumer/parity increment. Native Profile avatar/photo parity, Function-backed usage quota, account deletion/status/restore, a protected-runtime deletion-restore guard, and navigation-owned More/settings discoverability are now implemented. `profileImages`, `usageQuota`, and `accountLifecycle` are active native repositories; the remaining pending set is narrowed to `brainMemory`, `sessionWarmup`, `adminClaims`, and `adminApi`.

Brain memory was not activated merely to remove a pending marker: current native Today/Insights/runtime code does not consume persisted Brain memory. Session warmup remains browser-lifecycle-specific, and Admin/Wiki remain intentionally web-focused. This is recorded as an audited disposition rather than silent omission.

`expo-image-picker ~57.0.17` plus its CNG permission config was added for contextual native avatar selection. The existing bounded embedded `photoURL` contract is preserved; no profile-photo schema migration or Firebase Storage ownership was introduced. Native quota/account-lifecycle calls remain server-authoritative and the affected Functions accept only the established no-Origin native request shape while retaining Firebase bearer authentication. No Firebase deployment was performed.

Source validation passes: `migration:phase2:parity:source:validate`, aggregate `migration:phase2a2l:source:validate`, repository hygiene, Expo-forward, Phase 1L source gate and Phase 1M source gate. The focused native endpoint Origin/auth guard test passes 5/5. Clean CNG/native build/runtime/device validation for the new image-picker dependency and account/avatar flows remains **DEFERRED — Workflow 2**. Phase 2M remains **OPEN**. See `PHASE-2-NATIVE-RELEASE-PARITY-INCREMENT-2.md` and `evidence/phase2l/increment2-native-release-parity.json`.

# fitmacros React Native migration status

## 2026-09-14 Phase 2L Increment 1 — offline/native-runtime policy corrective

The user approved the first narrow Phase 2L increment after the fresh Workflow 1 audit. The current source now records the **actual Phase 2 native Firebase state** instead of the obsolete Phase 1D compile-shell state: RNFirebase app/auth/Firestore are active, while RNFirebase Functions/Storage packages are not installed because current server-owned operations use authenticated HTTPS Function/storage contracts and no verified consumer requires those SDK modules yet.

Native offline behavior remains intentionally different from the PWA service-worker model. Firestore-backed native data continues under the native Firestore SDK/local-persistence path. Server-owned Function operations now expose explicit `native_function_network_required` retryable failure semantics when transport is unavailable and do **not** invent a durable mutation queue or background worker.

No background-task, HealthKit/Health Connect, widget, Live Activity, Apple Watch or Wear OS dependency was introduced. `consentService.native.ts` is reconciled with the already-active Phase 2J runtime and now reports an active shared consent runtime while persistence remains solely owned by `useConsentPreferences.native` through AsyncStorage plus the existing Firestore preference contract.

The historical Phase 1D/platform-adapter validators were corrected so they continue enforcing platform boundaries without falsely requiring RNFirebase/native providers to be absent after Phase 2 activation. `npm run migration:phase1d:source:validate` and `npm run migration:phase2l:source:validate` pass in this implementation environment. Dependency-backed focused tests/strict TypeScript and native network-loss/recovery remain pending/deferred rather than inferred.

The seven secondary native Firebase fallbacks (`brainMemory`, `profileImages`, `sessionWarmup`, `usageQuota`, `adminClaims`, `accountLifecycle`, `adminApi`) remain explicit and unchanged in Increment 1. They belong to the next consumer/parity increment, not to speculative Phase 2L offline work. Phase 2M remains OPEN. See `PHASE-2L-OFFLINE-BACKGROUND-FUTURE-INTEGRATION.md` and `evidence/phase2l/offline-background-future-integration.json`.

## 2026-09-14 Workflow 1 React Native completion handoff

The user has intentionally switched the daytime migration strategy to **Workflow 1 - code-audit-first React Native source completion**. The remaining native/runtime/provider/store configuration campaign is paused until the user is home; this is a sequencing decision, not a validation PASS.

A fresh code audit of the final Stage 6 repository confirms the accepted Phase 2A-2K source implementation remains intact. `npm run migration:phase2a2k:source:validate`, `npm run repo:hygiene:validate`, `npm run expo:forward:validate`, `npm run migration:phase1l:source:validate`, and `npm run migration:phase1m:source:validate` all pass in the handoff environment. The earlier real iOS and Android development application compile PASS evidence remains recorded; Android/iOS install-launch smoke, EAS/device/provider/store/privacy and authorized Firebase deployment evidence remain open.

The next development session is authorized to continue remaining source implementation before those deferred native gates. Phase 2L must be read literally: audit native offline/network-loss behavior around RNFirebase persistence/local state, add background processing only for a real product requirement, and keep HealthKit/Health Connect/widgets/Live Activities/watch work future-scoped unless explicitly requested. Do not manufacture speculative Phase 2L code.

Before Phase 2M, the session must audit actual consumers of the remaining compile-safe native Firebase fallbacks (`brainMemory`, `profileImages`, `sessionWarmup`, `usageQuota`, `adminClaims`, `accountLifecycle`, `adminApi`), close only required first-release parity gaps, and reconcile the stale `consentService.native.ts` pending status with the active Phase 2J consent runtime. Native Profile avatar/account-lifecycle parity is a high-priority code-audit item. Admin/Wiki may remain intentionally web-focused where the master plan permits.

See `WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md`, `CONTINUATION-PROMPT-WORKFLOW1-RN-COMPLETION-2026-09-14.md`, and `evidence/audit/workflow1-react-native-completion-audit-2026-09-14.json`. Phase 2M remains an open native release evidence gate.

## 2026-09-13 post-Phase-2K Workflow 2 Stage 6 compile-complete / launch-pending status

The validation campaign remains on **Workflow 2 — Local Mac** using the GitHub-synchronized `main` repository as source of truth. Stage 5 backend safety is green: Functions passed **133/133** and the Firestore emulator/rules suite passed **43/43** with exit code 0 under Node `22.23.1` and Firebase CLI `15.24.0`; no Firebase resource was deployed.

Stage 6 now has real application compile evidence on **both platforms**. After correcting the isolated compile workspace inputs and exact workspace-scheme selection, `fitmacrosdev` compiled successfully with Xcode in a disposable no-space validation copy and produced `fitmacrosdev.app`. The source repo itself remains at its GitHub-linked path; a no-space validation copy is used because Expo Constants currently fails when the source path contains spaces.

Android initially failed at `:react-native-google-mobile-ads:compileDebugKotlin` because `react-native-google-mobile-ads` `16.5.0` pulled Google Mobile Ads Android SDK `25.4.0`, whose Kotlin metadata is `2.3.0`, while Expo SDK 57 compiles with Kotlin `2.1.20`. The approved minimal corrective pins `react-native-google-mobile-ads` exactly to `16.3.4`. A clean `npm ci` in the no-space validation copy resolved `16.3.4`, and `npm run native:compile:android` then completed `:app:assembleDebug` with **BUILD SUCCESSFUL in 2m 25s**, **708 actionable tasks**, and the harness line `fitmacros android development compile gate passed in an isolated CNG workspace.`

Android launch preparation also progressed: the available AVD is `Medium_Phone`, it booted successfully, and `adb devices` reported `emulator-5554	device`. The following APK install attempt did **not** prove a runtime failure; it referenced `/tmp/fitmacros-android-install-build.log` before a preserved compile had been run, so no `NATIVE_DIR`/APK path existed. APK install, Metro/dev-client startup and `/today` route smoke remain pending. iOS simulator install/launch also remains pending.

**Current gate:** iOS development application compile **PASS**; Android development application compile **PASS**; Android emulator boot **PASS**; Android APK install/route smoke **PENDING**; iOS simulator install/route smoke **PENDING**. EAS development builds, real-device/provider/store/privacy evidence and any authorized Firebase deployment remain open. Phase 2L stays blocked. See `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md`, `POST-PHASE2K-STAGE6-VALIDATION-AUDIT-2026-09-13.md`, and `evidence/validation/post-phase2k-workflow2-2026-09-13.json`.

## 2026-09-13 post-Phase-2K validation — focused tests and strict TypeScript green; Expo Doctor patch alignment corrective pending replay

Workflow 1 has cleared the root dependency-lock, web/PWA, source-audit, strict-TypeScript and focused Phase 2 test prerequisites. Clean root install succeeds, `npm run web:build` passes through Expo static export of 110 routes, `npm run dev` reaches the running web application without the prior Firebase default-app/native RevenueCat web leak, and `npm run expo:typecheck` / `tsc --noEmit` passes with zero errors.

Focused dependency-backed validation is now green for **Phase 2B through Phase 2K**. Phase 2I's corrected mixed Node/Vitest harness was replayed in StackBlitz and executed both intended families: 4/4 RevenueCat Functions helper tests plus 9/9 app-side RevenueCat tests. Phase 2B passed 10/10 Functions-side Node tests plus 12/12 app tests; Phase 2C 12/12; Phase 2D 9/9; Phase 2E 3/3; Phase 2F 5/5; Phase 2G 7/7; Phase 2H 16/16 app plus 38/38 Functions; Phase 2J 4/4 Functions plus 3/3 app; Phase 2K 2/2. `expo:variants:validate` and `expo:forward:validate` both pass.

The first current `npm run native:doctor` replay reached **17/21 checks**. Two checks were explicitly blocked by Expo/React Native Directory network/API failures. The `.expo` Git warning does not match the authoritative repository, which already contains `.expo/` in `.gitignore` and ships no `.expo` directory; workspace Git tracking still needs direct inspection before any ignore change. One deterministic dependency check reported five patch mismatches: `expo ~57.0.22`, `expo-dev-client ~57.0.19`, `expo-linking ~57.0.10`, `expo-router ~57.0.21`, and `expo-camera ~57.0.5` were expected.

This corrective checkpoint aligns exactly those five Expo SDK 57 patch declarations, their direct lock entries and the source validators that assert them. No feature/runtime, Firebase, RevenueCat, AdMob, Brain/domain, navigation, app-identity, EAS-profile or update-policy behavior changes. A clean online `npm ci` / `expo install --check` / Doctor replay remains required because the delivery environment cannot resolve the newly published package metadata.

**Stop boundary remains unchanged:** Phase 2L is blocked. Next verify the five-package dependency/lock alignment in Workflow 1, inspect `.expo` Git tracking, then run the isolated CNG prebuild gate. Full Functions/rules validation and later native compile/launch, EAS, real-device, provider/store/privacy and authorized deployment evidence remain open. See `evidence/validation/post-phase2k-workflow1-2026-09-13.json`.

## 2026-09-13 full Phase 2A–2K implementation audit checkpoint

A cross-phase source/code audit has been completed on the accepted Phase 2K repository. Overall implementation rating: **8.8/10**. `npm run migration:phase2a2k:source:validate` passes. The audit confirms real Expo/React Native ownership and real native product integration through Phase 2K, while also identifying the intentionally stale root dependency lock, missing current native/EAS/device evidence, pending Firebase deployment/provider configuration, secondary native repository parity questions and a stale native consent adapter status.

**Stop boundary:** do not begin Phase 2L until `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` has been executed far enough to establish a clean/understood dependency, build and runtime state. See `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md` and `evidence/audit/phase2a2k-full-implementation-audit-2026-09-13.json`.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## 2026-09-13 Phase 2G — native charts source implementation complete

After Phase 2H and Phase 2I were intentionally implemented first, the user explicitly returned to the skipped Phase 2G and authorized its implementation. Phase 2G is now implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_chart_renderer_source_complete`. The already accepted Phase 2H camera/scanner and Phase 2I RevenueCat work remains preserved.

Native core charts now use `react-native-svg` rather than Recharts/WebView. A shared platform-neutral chart presentation contract supplies domains, ticks, semantic series, reference lines, interaction intent and accessibility summaries to both Recharts web and the native SVG renderer. Today now uses animated native calorie/macro progress rings; Insights renders its six current trend meanings; Projection renders baseline/sustainable/adaptive paths plus target reference lines from the canonical projection engine payload.

Gesture Handler + Reanimated provide tap/pan scrubbing, a UI-thread crosshair, reduced-motion-aware animation and index-change-only React tooltip updates. Native charts expose adjustable accessibility actions for point-by-point VoiceOver/TalkBack inspection, while Today rings expose progressbar semantics. Existing web Recharts behavior remains web-owned.

`npm run migration:phase2g:source:validate` and the accumulated `npm run migration:phase2a2i:source:validate` pass. `react-native-svg` `15.15.4` is declared in accepted `package.json`; root lock reconciliation, focused tests/strict TypeScript, Doctor/CNG/native/EAS builds, real-device frame-time/long-range/scrub/dark-light/reduced-motion/accessibility proof remain deferred. Phase 2G changes no Firebase resource; the already-pending backend deployment from earlier accepted phases remains open separately.

See `PHASE-2G-NATIVE-CHARTS.md` and `evidence/phase2g/native-charts.json`. At this historical Phase 2G checkpoint, Phase 2J had not started; Phase 2J and Phase 2K were implemented later and are reflected in the current audit block above.

## 2026-09-13 Phase 2I — native RevenueCat billing source implementation complete

After the user requested a retry of the Phase 2H handoff and explicitly directed the migration to proceed to Phase 2I, native billing is now implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_revenuecat_billing_source_complete`. At the Phase 2I checkpoint, Phase 2G native charts was still pending by explicit sequencing override; that historical state is superseded by the later Phase 2G checkpoint above.

Native billing now uses `react-native-purchases` behind the native billing service. RevenueCat is configured with the signed-in Firebase UID as App User ID, account changes use the native SDK identity lifecycle, and the Premium native screen loads the exact configured offering/packages/products, performs native monthly/annual purchases, restores purchases and refreshes the shared Firestore billing snapshot. Paddle checkout/portal remain web-only.

The accepted catalog contract is `default` / `premium` / `$rc_monthly` / `$rc_annual` with products `fitmacros_premium_monthly` / `fitmacros_premium_annual`. Development/preview may use RevenueCat Test Store when configured; production fails closed unless the platform-specific RevenueCat public SDK key is present. Purchase success never writes durable entitlement from UI: the existing RevenueCat webhook remains the server normalization owner for `users/{uid}/entitlements/premium`.

Android purchase-resume behavior is persisted through an Expo CNG plugin that sets generated MainActivity launch mode to `singleTop`; generated native roots remain uncommitted. `react-native-purchases` `10.9.1` is now accepted in `package.json`; the intentionally deferred root lock remains unreconciled and a fresh native binary is required before runtime validation.

`npm run migration:phase2i:source:validate` and `npm run migration:phase2a2i:source:validate` pass. Dependency-backed tests/strict TypeScript, Expo/CNG/native/EAS builds, real store products/keys, sandbox/internal-track purchase/restore/account-switch QA and production webhook end-to-end verification remain explicitly deferred. Phase 2I itself does not modify Functions source; the previously pending corrective/Phase 2H Firebase deployment remains open separately.

See `PHASE-2I-NATIVE-BILLING.md` and `evidence/phase2i/native-billing.json`.

## 2026-09-13 Phase 2H — native camera/barcode/assisted-entry source implementation complete

After accepting the Phase 2F repository, the user explicitly directed the migration to implement Phase 2H next. This was a deliberate sequencing override of the master-plan order only: **at the Phase 2H checkpoint, Phase 2G remained pending; the later Phase 2G checkpoint above now supersedes that historical state.**

Phase 2H is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_camera_scanner_source_complete`. Native assisted entry now uses Expo Camera for real barcode recognition and meal-photo capture, contextual camera permissions, OS Settings recovery, foreground permission refresh, background camera unmounting, torch/front-back/zoom controls, camera-mount error recovery, duplicate barcode suppression and cancellation generation guards. Meal photos are resized/compressed through Expo ImageManipulator before the existing backend estimate contract is called.

Scanner result/error normalization is shared across web and native. Quick Log and Meals consume the real native Barcode Scan and Meal Scan composers, hand estimates into the existing editable form mapping, and persist accepted meal photos through the shared food-image schema. Native meal-photo preparation keeps separate scan/display/thumbnail variants, save-time image mutations clean up newly uploaded storage when the dependent log/template mutation fails, and the native Firebase data service now activates scanner and food-image repositories instead of leaving those owners pending.

The existing scanner/image Functions now allow missing browser Origin only for identified native requests while retaining Firebase bearer auth, UID/path ownership, payload validation, quotas/rate limiting and browser Origin enforcement. This Functions source change requires a later tested Firebase deployment. Web/PWA keeps its browser media + ZXing implementation; no WebView/Capacitor/browser camera path was copied into native.

`npm run migration:phase2h:source:validate` passes. The aggregate Phase 2A–2H source composite is rerun during final handoff packaging. Root dependency/lock reconciliation, strict TypeScript/focused tests, clean CNG, iOS/Android/EAS builds, deployed Functions and real-device permission/camera/lifecycle/rotation/torch/zoom/barcode/photo/accessibility QA remain explicitly deferred.

See `PHASE-2H-NATIVE-CAMERA-SCANNER.md` and `evidence/phase2h/native-camera-scanner.json`.
## 2026-09-13 Phase 2F — native animation/touch/haptics source implementation complete

The user explicitly authorized Phase 2F after accepting the Phase 2A–2E native feature-integration corrective repository for sequencing. Phase 2F is now implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_motion_touch_haptics_source_complete`.

Native shared controls now use a Reanimated-backed `Pressable.native.tsx` motion contract instead of feature-local transform logic. `Button` opts into standard press feedback, selection controls use a subtler profile, and the web fallback remains non-haptic. `expo-haptics` is active only through the native haptics adapter: native tabs/selects/date-time selection use selection feedback, while successful Today/History/Quick Log/Meals/Profile/Onboarding/Feedback outcomes emit success feedback only after the product action succeeds.

The real native composer shell now owns Reanimated panel/backdrop entrance/exit and an interruptible handle-only dismissal gesture. In-flight translation is cancelled on gesture start and cancelled gestures spring safely back to rest. `NativeInteractionProvider` applies the system reduced-motion preference through Reanimated, and Phase 2F timing/spring paths use system reduced-motion semantics. No native reorder/carousel behavior was invented because the current product has no such native gesture owner yet.

`npm run migration:phase2f:source:validate` and `npm run migration:phase2a2f:source:validate` pass. Dependency-backed tests/strict TypeScript, Expo dependency/CNG checks, iOS/Android/EAS builds, real-device haptic appropriateness, gesture interruption/cancellation, reduced-motion, accessibility and frame-time evidence remain deferred. Phase 2F adds `expo-haptics` `~57.0.2`; the intentionally deferred root lock must later be regenerated from accepted `package.json`, and a fresh native binary is required before runtime validation/release. Phase 2F adds no Firebase change; the existing corrective Functions deployment requirement remains open separately.

See `PHASE-2F-NATIVE-ANIMATION-TOUCH-HAPTICS.md` and `evidence/phase2f/native-animation-touch-haptics.json`.

At this Phase 2F historical checkpoint, Phase 2G had not started; that statement is superseded by the later authorized Phase 2G checkpoint above.

## 2026-09-12 Phase 2A–2E corrective — real native feature integration implemented

The user explicitly approved a native-first corrective pass after a code audit proved that the Phase 2C navigation, Phase 2D interaction primitives, and Phase 2E list infrastructure were architecturally sound but under-integrated with real product routes. The correction is now implemented at the source/code level with checkpoint `source_implementation_complete_runtime_validation_deferred`.

Core native routes now render real React Native feature owners for Onboarding, Profile, Today, History, Quick Log, Meals, Insights, Projection Simulator, Premium, Notifications, Feedback and Install App. Today/History/Quick Log/Meals consume the Phase 2D/2E composer/list primitives with actual fitmacros data/state instead of migration cards. Admin/Wiki use explicit native utility handoff surfaces because the master plan permits those low-frequency tools to remain web-focused unless native product requirements justify full duplication.

The core native Firebase data service is now active for profile/onboarding/targets/daily logs/history/templates/entitlements/weight/program phases/auto-log plus authenticated feedback and welcome-email server contracts. Shared Brain/domain/Zustand ownership is preserved. A native protected runtime clears user-scoped shared-store state on auth UID changes before rehydration, preventing cross-account cache reuse.

The integration audit also corrected an actual server transport incompatibility: explicitly opted-in authenticated Functions now allow missing browser Origin for native HTTPS clients while preserving browser Origin enforcement, Firebase bearer authentication, payload validation and rate limiting. Native feedback uses authenticated Firebase identity instead of pretending a browser Turnstile flow exists on iOS/Android; web feedback remains Origin + Turnstile protected. `functions/index.js` therefore requires a later tested Firebase backend deployment before dependent native runtime release.

`npm run migration:phase2a2e:source:validate` passes and includes the corrective integration audit plus Phase 2A–2E/routing/native-boundary source regressions. Dependency-backed tests/strict TypeScript, Expo dependency checks, CNG/native builds, EAS, real-device behavior/performance/accessibility and the already-open Phase 2A/2B external gates remain deferred. See `PHASE-2A-2E-NATIVE-FEATURE-INTEGRATION-CORRECTIVE.md` and `evidence/phase2e/native-feature-integration-corrective.json`.

At this corrective historical checkpoint, Phase 2F had not started; that statement is superseded by the authorized Phase 2F checkpoint above.

## 2026-09-12 Phase 2E — native lists/scrolling/performance source implementation complete

The user explicitly accepted the Phase 2C and Phase 2D source checkpoints for migration sequencing for now and authorized full Phase 2E implementation while keeping the broader dependency/native/device validation tranche deferred. Phase 2E is therefore implemented at the **source architecture** level and is not formally closed.

The repository now has shared FlatList/SectionList screen owners, fitmacros workload render profiles, explicit native log and grouped-History list owners, native sticky-section ownership, and a one-primary-vertical-scroll-owner contract for current protected native feature surfaces. The current `AuthenticatedFeatureRouteScreen` no longer owns a `ScrollView`; it uses the shared virtualized screen owner. History source architecture explicitly uses one SectionList rather than nested independently scrolling day-entry cards. FlashList remains absent because the master plan requires real profiling evidence before adopting it. Phase 2C tab state-preservation configuration and the Phase 2D composer-specific keyboard-aware scroll owner remain intact.

The Phase 2E source validator and relevant Phase 2D/2C/2B/auth/routing/native-boundary regressions pass. The focused list-performance test is authored but, under the user's current sequencing direction, dependency-backed tests/strict TypeScript/CNG/native builds and real-device high-volume frame-time/memory/accessibility profiling remain deferred. See `PHASE-2E-LISTS-SCROLLING-PERFORMANCE.md` and `evidence/phase2e/native-lists-scrolling-performance.json`.

At this Phase 2E historical checkpoint, Phase 2F had not started automatically; that statement is superseded by the authorized Phase 2F checkpoint above.

## 2026-09-12 Phase 2D — native keyboard/forms/composers source implementation complete

The user explicitly authorized full Phase 2D implementation while continuing the code-audit-first migration approach and deferring broader dependency/native/device validation until substantial progress has been made. Phase 2D is therefore implemented for sequencing at the **source architecture** level; it is not formally closed.

The native interaction root now installs Gesture Handler and Keyboard Controller behind a `.native` provider boundary. Shared form primitives include native keyboard/autofill intent mapping and a keyboard-aware form scroll owner; the native login form exercises those shared owners. The existing Phase 1E `ComposerContent` / `ComposerShell` split is preserved, while native composer presentation now owns safe areas, bounded rotation-aware height, keyboard-aware internal scrolling, handle-only drag-vs-scroll arbitration, and Reanimated/Gesture Handler dismissal without per-frame React state. Completion from the UI runtime uses the non-deprecated React Native Worklets scheduling boundary. A shared `DateTimeField` provides Expo UI native date/time controls and semantic web date/time input behavior without moving browser mechanisms into native.

The Phase 2D source validator and relevant Phase 2C/Phase 1E/routing/native-boundary source regressions pass. New focused unit tests are authored but intentionally not claimed as executed until the deferred root dependency/lock reconciliation. The existing package lock remains intentionally older than the accepted package declaration set; do not roll dependencies backward to match it. Strict TypeScript, Expo dependency compatibility, clean CNG, iOS/Android builds, EAS, rotation/hardware-keyboard/Android-resize behavior, drag-vs-scroll device QA and VoiceOver/TalkBack remain explicitly pending. See `PHASE-2D-KEYBOARD-FORMS-COMPOSERS.md` and `evidence/phase2d/native-keyboard-forms-composers.json`.

At this Phase 2D historical checkpoint, Phase 2E had not started; that sequencing statement is superseded by the authorized Phase 2E source checkpoint recorded above.

## 2026-09-12 Phase 2C — native shell/navigation source implementation complete

The user explicitly directed the migration to prioritize thorough source/code audit and implementation logic while deferring dependency-backed/native runtime validation until later substantial progress. Phase 2C is therefore implemented and accepted for sequencing at the **source architecture** level only; it is not formally closed.

The protected native route tree now uses Expo Router Stack-over-Tabs ownership: Today, History, Quick Log, Insights and Meals live in an invisible `(tabs)` route group that preserves their canonical URLs, while Profile/Premium/Notifications/Projection/Feedback/Install/Admin/Wiki remain sibling native stack routes. Primary tabs intentionally retain visited state (`lazy`, `freezeOnBlur`, no pop-to-top on blur) and Android tab-back history. Native stack gesture ownership replaces React-state screen swapping; the retired activeTab bridge remains absent. Safe-area/status-bar ownership is native, while the existing web `AuthenticatedWebShell.web.tsx` remains unchanged.

A native-specific auth route boundary now preserves validated protected `returnTo` intent through login/onboarding without adding a second ordinary-link listener; Expo Router remains ordinary Universal/App Link navigation authority and Phase 2B retains provider-specific email-link interception. Dependency-free Phase 2C plus relevant Phase 2B/1H/1I/routing source validators pass. Strict TypeScript, dependency-backed tests, CNG, native builds, device back/scroll/resume/deep-link QA and all still-open Phase 2A/2B external evidence are deliberately deferred and remain pending. See `PHASE-2C-NATIVE-SHELL-NAVIGATION.md` and `evidence/phase2c/native-shell-navigation.json`. At this Phase 2C historical checkpoint, Phase 2D had not started automatically; the later authorized Phase 2D implementation is recorded above.


## 2026-09-12 Phase 2B — native auth/link source implementation complete

The authorized Phase 2B source work is implemented behind the existing platform seams: RNFirebase Auth/Firestore, native Google credential exchange, Sign in with Apple, provider-specific capability reporting, auth observation/session restore/sign-out, narrow native profile bootstrap, AsyncStorage-backed magic-link pending state, native email-link completion, Expo Universal/App Link config, signing-derived association-file generation, and the existing Firebase Function extended for native action-code settings. Web Firebase-JS behavior and Expo Router authority remain unchanged.

Source validation passes with `validate-phase2b-native-auth-links.mjs` and the updated Phase 1H source validator. This delivery intentionally retains the pre-implementation `package-lock.json` by user instruction; regenerate it in StackBlitz from `package.json`, then run the dependency-backed Phase 2B/type/CNG/web gates. Formal Phase 2B closure still requires real signing/provider configuration, deployed association verification, native builds/EAS evidence, and real-device lifecycle QA. Phase 2A formal native evidence remains open.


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

## 2026-09-13 post-Phase-2K native validation infrastructure corrective

Workflow 1 confirmed the five direct Expo SDK 57 patch alignments and preserved all previously green web/type/source gates. `npx expo install --check` reports dependencies up to date. Expo Doctor still identified one deterministic local dependency mismatch: `expo@57.0.22` requires nested `@expo/cli ^57.0.24`, while the accepted lock resolved `57.0.23`. The lock now resolves `57.0.24` and records the current Expo dependency range; root `package.json` is unchanged.

The first isolated `native:prebuild:development` run failed before CNG generation because `scripts/validate-expo-native-prebuild.mjs` omitted the repository-owned `plugins/` directory from its temporary project copy. `app.config.ts` correctly referenced `./plugins/withRevenueCatAndroidLaunchMode.cjs`; the validator workspace simply did not contain it. The harness now copies `plugins/` alongside `config/firebase`, `src`, and `public`. This is a validation-infrastructure correction only; the RevenueCat plugin itself and native product behavior are unchanged.

Acceptance remains pending a clean Workflow 1 replay of `npm ci`, `npx expo install --check`, `npm run native:doctor`, and `npm run native:prebuild:development`. The two Doctor online checks that previously failed from Expo/RN Directory network responses remain external/inconclusive, while `.expo/` is already ignored and untracked by actual Git evidence. Phase 2L remains blocked.

## 2026-09-13 — Android scheme / RevenueCat launch-mode compatibility corrective

Workflow 1 now proves isolated development CNG generation itself succeeds, but Expo emitted an Android scheme warning because its built-in scheme writer only targets `singleTask` activities while RevenueCat requires `standard` or `singleTop` for purchase-resume safety. The accepted fitmacros plugin already intentionally owns `singleTop`; this checkpoint extends that same native boundary to own the custom fitmacros URI-scheme intent filter as well.

The generated Android project must now prove both conditions before prebuild validation can pass: `MainActivity` uses `android:launchMode="singleTop"` and the expected app-variant scheme is present (`fitmacros-dev`, `fitmacros-preview`, or `fitmacros`) on a `VIEW`/`DEFAULT`/`BROWSABLE` filter. HTTPS App Links remain owned by Expo config and are not rewritten by this corrective.

This is a native configuration compatibility fix only. No RevenueCat purchase logic, entitlement authority, routing behavior, Firebase code, UI, dependency declaration, or lockfile changed. Phase 2L remains blocked until the corrected isolated prebuild replay is clean and later native/device gates are understood.

## 2026-09-14 — Phase 2 final source-completion / Phase 2M release-gate checkpoint

The user authorized continuation through the final Phase 2 phase. The repository now has **Phase 2A–2L source implementation complete** plus the source-side Phase 2M owners needed for an honest final release campaign. Phase 2M now includes repository-owned Maestro smoke flows for signed-out auth entry, authenticated primary navigation, Profile/account parity surfaces, native integration surfaces, camera-permission fallback and Android airplane-mode shell recovery. No credentials or production auth bypass are embedded.

A machine-readable final evidence ledger now lives at `docs/migration/react-native/evidence/phase2m/release-gate.json`. `npm run migration:phase2m:release:gate` is deliberately fail-closed: it cannot pass while any required dependency/test/native build/runtime/device/accessibility/provider/store/backend/internal-distribution/submission-approval row remains open.

Current source evidence on this repository: `npm run migration:phase2m:e2e:source:validate` **PASS** and `npm run migration:phase2a2m:source:validate` **PASS**. A clean `npm ci --ignore-scripts --no-audit --no-fund` attempt in the AI container could not resolve registry tarballs and logged `EAI_AGAIN`; the partial `node_modules` tree was removed. Therefore strict TypeScript, dependency-backed Vitest, current CNG/native compile, Maestro runtime execution and all provider/store/device evidence remain open. Running the release gate correctly reports **OPEN** rather than fabricating Phase 2 completion.

**Current truth:** Phase 2 source implementation is complete. **Overall Phase 2 and Phase 2M are not yet PASS.** The next execution environment is Workflow 2 — Local Mac using this exact repository.



## 2026-09-24 — User-authorized authenticated redesign source handoff

The user authorized a shared React Native product experience, including reorganized navigation and feature discovery. See `docs/authenticated-redesign/STATUS.md`, `HANDOFF.md` and `VALIDATION.md`. The four visible sections are Today, Food, Progress and You on all platforms; existing route and platform-service boundaries remain. This source work does not close Phase 2M, native compilation/device/provider/store/privacy gates or existing failing tests. Public marketing and canonical Brain/backend/rules/indexes remain unchanged.
