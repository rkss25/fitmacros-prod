## 2026-09-14 — Phase 2M source-preparation checkpoint

**Checkpoint:** `phase2m_source_preparation_complete_runtime_gate_open`  
**Classification:** SOURCE PREPARATION COMPLETE — runtime/release evidence deferred

- Full accepted Phase 2A–2L + Increment 2 source chain is protected by a Phase 2M preparation validator.
- Native public/not-found product flows no longer expose migration-phase placeholder copy.
- Production RevenueCat and live AdMob fail-closed source policies are explicitly guarded.
- Release/privacy/checkpoint/parity/risk evidence is updated.
- Phase 2M itself remains OPEN; no native/device/accessibility/provider/store/deployment gate is relabeled as passed.

## 2026-09-14 — Phase 2L completion Increment 2 / first-release native parity checkpoint

**Checkpoint:** `phase2l_increment2_native_release_parity_source_complete`  
**Classification:** IMPLEMENTED — runtime validation deferred

- Native Profile avatar/photo workflow is present with Expo image picker/manipulator and the existing shared profile-photo contract.
- Native usage quota and account lifecycle repositories are active through authenticated server-owned Function contracts.
- Account deletion grace-period restore blocks normal protected bootstrap until resolved.
- Native More/settings is discoverable from the protected navigation shell without creating `/more`; Admin/Wiki remain web-focused.
- Remaining pending repositories are only Brain memory, session warmup, admin claims and admin API after consumer-level audit.
- Source gates pass; focused native endpoint Origin/auth text guard passes 5/5.
- New native dependency/CNG/runtime/device evidence remains deferred to Workflow 2; Firebase deployment was not performed; Phase 2M remains open.

# fitmacros React Native migration checkpoints

## 2026-09-14 Phase 2L Increment 1 source checkpoint

Status: `source_policy_implemented_runtime_validation_deferred`.

The narrow Phase 2L source corrective is implemented without adding speculative native capabilities. Current RNFirebase app/auth/Firestore ownership is recorded accurately; native Function transport is explicitly network-required with no durable offline queue; native source is guarded against PWA service-worker/cache ownership; and no background/health/watch/widget/Live Activity dependency is present.

The stale native consent adapter status is reconciled with Phase 2J without creating a second state/persistence owner. The seven consumer-audited secondary native Firebase fallbacks remain explicit for the next parity increment.

Source gates: `migration:phase1d:source:validate` **PASS** and `migration:phase2l:source:validate` **PASS**. Focused dependency-backed tests/strict TypeScript remain pending replay in an environment with a complete dependency install. Network-loss/recovery is **DEFERRED — Workflow 2**. Phase 2M is still OPEN.

## 2026-09-14 Workflow 1 source-completion checkpoint

The user has elected to finish the remaining React Native source development during the office/StackBlitz workflow and defer native runtime/configuration evidence until returning home. This intentionally supersedes the older procedural "do not begin Phase 2L until runtime smoke" stop boundary for **source sequencing only**; no deferred evidence is relabeled as passed.

The final Stage 6 source was re-audited. Aggregate Phase 2A-2K source validation, repository hygiene, Expo-forward ownership, Phase 1L source compile-gate validation and Phase 1M source cutover-readiness validation all pass. Existing real iOS and Android compile evidence remains PASS. Install/launch smoke and external release evidence remain deferred.

Phase 2L must stay narrow and product-driven. No speculative background/HealthKit/Health Connect/widget/watch work is authorized. The next code pass must audit real native offline/network-loss requirements and then classify the remaining pending native Firebase repository members by actual consumer and first-release parity need. Highest-confidence audit targets are profile avatar/photo, account lifecycle, Brain-memory persistence, session lifecycle, usage-quota ownership and the stale native consent service status.

Phase 2M may be prepared at source level but cannot be closed in Workflow 1. See `WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md`.

## 2026-09-13 Workflow 2 Stage 6 compile gates green / launch evidence pending

The post-Phase-2K validation campaign remains on the synchronized Local Mac repository. Stage 5 is **PASS** with Functions **133/133** and Firestore emulator/rules **43/43**; no Firebase deployment occurred.

Stage 6 compile evidence is now green on both platforms. The corrected harness built workspace/scheme `fitmacrosdev`, produced `fitmacrosdev.app`, and ended with Xcode `BUILD SUCCEEDED` in a disposable no-space validation copy. The GitHub-linked source repo path remains unchanged; the no-space copy is validation-only because Expo Constants currently fails when the source path contains spaces.

On Android, the prior Kotlin blocker was resolved by the approved exact `react-native-google-mobile-ads@16.3.4` compatibility pin. A clean validation copy confirmed the package resolves to `16.3.4`; `npm run native:compile:android` then completed `:app:assembleDebug` with **BUILD SUCCESSFUL in 2m 25s**, **708 actionable tasks**, and the fitmacros isolated-CNG compile pass line. The build still emits upstream/deprecation/D8 warnings, but none failed the compile gate and no opportunistic toolchain upgrade is authorized from warnings alone.

Runtime evidence is only partially started. The `Medium_Phone` AVD booted and appeared as `emulator-5554	device`. The first APK install attempt was procedural-only and incomplete because `/tmp/fitmacros-android-install-build.log` had not been created by a `FITMACROS_KEEP_NATIVE_COMPILE_TEMP=1` compile, leaving no preserved APK path. This is **not** an application runtime failure. Android APK install + `/today` route smoke and iOS simulator install + route smoke remain pending.

**Current gate:** iOS compile **PASS**; Android compile **PASS**; Android emulator boot **PASS**; both platform app install/launch smoke evidence **PENDING**; EAS/device/provider/store/privacy and authorized Firebase deployment evidence remain open. Phase 2L remains blocked.

## 2026-09-13 post-Phase-2K validation corrective checkpoint

Workflow 1 now has a reconciled root dependency graph, working Expo web development runtime, passing production static export, passing Phase 2A–2K source validation, clean strict TypeScript, and green focused dependency-backed tests through Phase 2K. The corrected Phase 2I harness replay executed 4/4 Functions RevenueCat tests plus 9/9 app-side RevenueCat tests, closing the focused Phase 2B–2K test layer.

The first current Expo Doctor replay reached 17/21. Two checks were explicit online-service failures, one `.expo` warning conflicts with the canonical repository state (`.expo/` is already ignored and absent from the handoff), and one deterministic package check identified five one-patch SDK 57 mismatches. This corrective checkpoint aligns only `expo ~57.0.22`, `expo-dev-client ~57.0.19`, `expo-linking ~57.0.10`, `expo-router ~57.0.21`, and `expo-camera ~57.0.5`, together with their direct lock entries and matching source-validator expectations.

No product/runtime, Firebase, RevenueCat, AdMob, entitlement, navigation, native identity, EAS profile or update policy changes are included. The package/lock correction still requires Workflow 1 online `npm ci`, `expo install --check`, Doctor and web/type/source replay before the dependency/config gate can be marked clean. Phase 2L remains blocked pending that replay, `.expo` Git-state inspection, isolated CNG generation, Functions/rules, native/EAS/device/provider/store/privacy and deployment evidence. See `evidence/validation/post-phase2k-workflow1-2026-09-13.json`.

## 2026-09-13 full Phase 2A–2K implementation audit checkpoint

A cross-phase source/code audit has been completed on the accepted Phase 2K repository. Overall implementation rating: **8.8/10**. `npm run migration:phase2a2k:source:validate` passes. The audit confirms real Expo/React Native ownership and real native product integration through Phase 2K, while also identifying the intentionally stale root dependency lock, missing current native/EAS/device evidence, pending Firebase deployment/provider configuration, secondary native repository parity questions and a stale native consent adapter status.

**Stop boundary:** do not begin Phase 2L until `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` has been executed far enough to establish a clean/understood dependency, build and runtime state. See `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md` and `evidence/audit/phase2a2k-full-implementation-audit-2026-09-13.json`.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


## Historical checkpoint — 2026-09-13 Phase 2G resumed after Phase 2I

The user explicitly returned to the intentionally skipped Phase 2G after accepting the Phase 2I repository. The current source checkpoint is `native_chart_renderer_source_complete` with status `source_implementation_complete_runtime_validation_deferred`.

Phase 2G selects `react-native-svg` for native core charts behind a platform-neutral chart presentation contract while preserving Recharts on web. Real native Today/Insights/Projection consumers, pan/tap inspection, Reanimated/reduced-motion behavior, target/reference lines and accessibility actions are implemented at source level. Phase 2H and Phase 2I remain preserved and are not rolled back by this sequencing correction.

Source gates `npm run migration:phase2g:source:validate` and `npm run migration:phase2a2i:source:validate` passed at that checkpoint. Dependency/lock, strict TypeScript, CNG/native/EAS and real-device chart performance/accessibility evidence remained open. At this historical checkpoint Phase 2J was next and not yet started; Phase 2J and Phase 2K were implemented later and are superseded by the current audit checkpoint above.

## 2026-09-13 — Phase 2I native RevenueCat billing

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_revenuecat_billing_source_complete`

The user explicitly directed Phase 2I after retrying the Phase 2H delivery. Phase 2G was pending at that historical checkpoint by sequencing override; that historical state is superseded by the current Phase 2G checkpoint above.

Source implementation now uses `react-native-purchases` for iOS/Android, identifies RevenueCat customers with the signed-in Firebase UID, validates the exact `default` offering / `premium` entitlement / monthly+annual package and product IDs, enables real native purchase/restore UI, refreshes the existing Firestore billing snapshot after store operations, blocks Paddle from native and preserves the existing RevenueCat webhook as durable entitlement authority. Development Test Store fallback is permitted only outside production; production requires platform-specific public SDK keys. An Expo CNG plugin owns the Android `singleTop` MainActivity launch-mode requirement.

Source gates `migration:phase2i:source:validate` and `migration:phase2a2i:source:validate` pass. Lock/dependency reconciliation, strict TypeScript/focused tests, CNG/native/EAS builds, App Store/Play product configuration, sandbox/internal-track transactions, restore/account-transition QA and production webhook end-to-end evidence remain deferred. Phase 2I adds no Functions source change; already-pending backend deployment requirements from earlier checkpoints remain open.

See `PHASE-2I-NATIVE-BILLING.md` and `evidence/phase2i/native-billing.json`.

Last reconciled: 2026-09-13

## 2026-09-08 validation checkpoint policy

Phase 1E–1J are accepted at the current repository checkpoint after direct code audit and accumulated implementation evidence. Routine validators must remain small, deterministic and proportional to touched scope. Do not recursively replay accepted phases or treat stale mocks, shared-process Firebase state, exact-copy checks or shell orchestration hangs as product blockers unless they expose an actual implementation requirement failure.

## Core principle

**Small implementation scope, complete repository checkpoint, controlling PDF phase order.**

The high-level phase names/numbers come from `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`. Repository checkpoint labels may subdivide a phase for safe execution, but they must never rename later master-plan phases or change their order.

## Source-of-truth protocol

Every migration step must:

1. start from the latest user-approved complete repository ZIP;
2. read `docs/dev-rule/development-session-rules.md` and the migration control docs;
3. verify current code owners/tests before editing;
4. implement only the authorized master-plan phase/sub-checkpoint;
5. run all relevant validation available in the current environment;
6. record deferred checks truthfully;
7. update `STATUS.md`, parity/ADR/risk/validation docs, `CHANGELOG.md`, and other durable owners affected;
8. return one complete repository ZIP with project packaging rules preserved;
9. make that approved ZIP the next source of truth.

Never restart from an earlier checkpoint after later approved work exists.

## Controlling Phase 1 sequence

```text
Phase 1A — Freeze, inventory and executable baseline
→ Phase 1B — Create the Expo universal foundation
→ Phase 1C — Migrate Brain/domain contracts first
→ Phase 1D — Data, Firebase and environment abstraction
→ Phase 1E — Universal design system and UI primitives
→ Phase 1F — Expo Router and web route architecture
→ Phase 1G — Public website, SEO and PWA migration
→ Phase 1H — Authentication/session migration
→ Phase 1I — Protected feature migration sequence
→ Phase 1J — Web-only integrations inside the universal repo
→ Phase 1K — Vercel/build/release pipeline migration
→ Phase 1L — Continuous native compile gate
→ Phase 1M — Full parity, cutover and retirement
→ Phase 2 — Native mobile completion and polish
```

Protected-feature order under Phase 1I begins with onboarding + Profile fundamentals. It is **not** Phase 1C.

## Phase 1A closure

`PHASE-1A-CLOSURE.md` is the acceptance ledger.

Phase 1A is closed as of 2026-09-05. Item 2 remains satisfied by the exact-commit validation and explicit failure dispositions in `evidence/phase1a/EXACT-BASELINE-VALIDATION.md`; failed commands and blocked nested checks are not relabeled as passes.

Item 4 is closed by explicit user waiver, not screenshot completion. `evidence/phase1a/phase1a-item4-waiver.json` records that the user instructed the migration to move on without the authenticated/mobile runtime screenshots and confirmed an older legacy-repository backup is retained. The 20-state matrix stays preserved and incomplete. Phase 1B subsequently closed on 2026-09-07; Phase 1C is accepted after its 56-file / 404-test + TypeScript Workflow 1 gate; Phase 1D is accepted after its source/adapter + 8-file / 30-test + TypeScript Workflow 1 gate. On 2026-09-07 the user accepted Phase 1E for sequencing while deferring its formal validation, then explicitly authorized Phase 1F.

## Native recovery requirement

The legacy recovery identity retained for Phase 1B item 4 is:

- `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256 `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`

On 2026-09-07 the user explicitly approved the checksum-pinned full legacy archive plus additional user-retained full legacy backups as sufficient recovery protection for native-project ownership transfer. This exception is recorded in `evidence/phase1b/native-ownership-backup-exception.json` and supersedes only the Git-specific tag/branch recovery mechanism for this completed Phase 1B checkpoint.

Do not invent, repair, or require extra Git recovery refs for Phase 1B item 4 unless new contradictory evidence appears.

## Historical internal checkpoint labels

The following labels are retained only for traceability of approved work already present in the repository:

| Internal label | Historical work | Master-plan mapping |
| --- | --- | --- |
| 1B.1 | Expo/TS/Router/dev-client foundation | Phase 1B groundwork |
| 1B.2 | route groups/platform shells | Phase 1F groundwork + Phase 1B router-root setup |
| 1B.3 | static web/PWA/SEO foundation | Phase 1G groundwork + Phase 1B static output |
| 1B.4 | service/data adapter boundaries | Phase 1D groundwork + Phase 1B item 9 |
| 1B.5 | Brain/domain/runtime compatibility | Phase 1C groundwork |
| 1B.6 | composed deterministic foundation gate | internal validation checkpoint only |

Do not delete or roll back this approved work. Also do not treat its presence as automatic acceptance of the corresponding master-plan phase.

## Master-plan Phase 1B acceptance ledger

The next implementation/audit must evaluate the nine section 6.2 requirements directly:

1. Expo SDK 57 + TypeScript + Expo Router using stable tooling.
2. `src/app` as Expo Router root and Metro web bundler.
3. static web output.
4. `expo-dev-client` + CNG, with native-project ownership transferred after safe legacy recovery is preserved. For the accepted 2026-09-07 checkpoint, the user-approved checksum-pinned backup exception satisfies that recovery condition.
5. `app.config.ts`, `eas.json`, and production identity `app.fitmacros.app` unless an explicit provider/store requirement proves otherwise.
6. real development/preview/production application variants that can coexist on devices.
7. exact supported Node 22 LTS patch + npm + committed lockfiles while preserving Functions compatibility.
8. Expo Doctor + Expo dependency validation repository scripts.
9. platform adapter directories + dependency-boundary tests before feature SDK imports.

A future Phase 1B checkpoint may be subdivided into small reviewable changes, but those sub-checkpoints must be named as subdivisions of **master-plan Phase 1B**, not as replacements for Phases 1C–1M.

## Checkpoint acceptance template

Every handoff records:

### Source

- input ZIP name
- input ZIP SHA-256 when practical
- controlling master-plan phase and sub-checkpoint

### Scope

- exact authorized requirement(s)
- explicit out-of-scope items

### Changed files

- full list
- architectural owner for each change

### Validation

- exact commands run
- pass/fail result
- exact blockers
- external/native/device validation deferred when not performed

### Release/deploy classification

- dependency install required: Yes/No
- Vercel deploy required: Yes/No
- Firebase deploy required: Yes/No
- EAS build/update required: Yes/No
- local iOS build required: Yes/No
- local Android build required: Yes/No

### Output

- complete repository ZIP
- SHA-256
- next authorized master-plan phase/sub-checkpoint

## Production-fix reconciliation rule

If production React/Vite receives a fix after the migration fork:

1. record it in `LEGACY-PORT-LEDGER.md`;
2. determine whether the same behavior exists in the universal migration architecture;
3. port/reimplement it at the correct shared/domain/platform layer;
4. validate parity;
5. close the ledger row only with evidence.

Before production cutover, run a reconciliation/freeze window so no legacy fix is lost.

## Phase 1I sequencing disposition and Phase 1J checkpoint — 2026-09-07

The user explicitly accepted Phase 1I for migration sequencing while keeping its formal dependency-backed/native evidence deferred, then authorized Phase 1J as the final implementation phase for this session. No deferred Phase 1E–1I command/evidence is represented as a pass.

The Phase 1J implementation candidate covers all six controlling web-integration requirements: Paddle, AdSense, Turnstile, GA4 and Sentry are isolated behind explicit web adapters/composition ownership while native/universal paths stay browser-provider-free. Source validation passes. See `PHASE-1J-WEB-INTEGRATIONS.md`.

## Phase 2A–2E native feature-integration corrective checkpoint — 2026-09-12

The user approved a corrective pass after the Phase 2A–2E audit found that native infrastructure existed but the real product feature bodies had not been integrated deeply enough. That correction became the source checkpoint at the time; it remains preserved beneath the later Phase 2F/2H/2I/2G checkpoints.

Core native routes now use real feature owners, Phase 2D composer/form/date primitives are consumed by actual product workflows, Phase 2E virtualized list owners carry actual Today/History/Quick Log/Meals data, and the core native Firebase repository layer is active. The corrective source composite passes. Functions transport was also corrected for explicitly authenticated originless native HTTPS requests; the resulting backend source change requires a later tested Firebase deployment.

This checkpoint advances implementation, not formal evidence. All deferred Phase 2A/2B external/native gates and Phase 2C–2E dependency/runtime/device/performance gates remain open. Phase 2F was later explicitly authorized and is recorded below.

## Phase 2F native animation/touch/haptics checkpoint — 2026-09-13

The user explicitly authorized Phase 2F after accepting the Phase 2A–2E corrective repository for migration sequencing. Source implementation is complete with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_motion_touch_haptics_source_complete`.

The checkpoint adds shared native Reanimated press feedback, deliberate Expo Haptics selection/outcome feedback, cancellation-safe native composer motion and system reduced-motion handling. These behaviors are integrated with the real native product surfaces established by the corrective pass; they are not placeholder-only infrastructure. `npm run migration:phase2f:source:validate` and `npm run migration:phase2a2f:source:validate` pass.

Phase 2F adds `expo-haptics` `~57.0.2`; root dependency/lock reconciliation, strict dependency-backed validation, CNG/native/EAS builds and real-device motion/haptic/accessibility/performance evidence remain open. A fresh native binary is required after dependency reconciliation. Phase 2F changes no Firebase resource; the earlier corrective Functions deployment remains pending separately.

## Phase 2H native camera/barcode/assisted-entry checkpoint — 2026-09-13

After accepting the Phase 2F repository, the user explicitly authorized Phase 2H next. This intentionally overrides only the immediate master-plan sequencing; **Phase 2G was pending at that historical checkpoint and must not be relabeled as completed.**

Phase 2H source implementation is complete with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_camera_scanner_source_complete`. Native Quick Log and Meals now consume real Expo Camera barcode/meal-photo flows, shared scanner/result contracts and active native scanner/food-image repositories. Permission/lifecycle/settings recovery, camera-error fallbacks, torch/zoom/facing, duplicate suppression and cancellation guards are represented in source. Browser camera + ZXing remains web-owned.

The relevant scanner/image Functions now support identified originless native HTTPS requests while retaining Firebase bearer auth and browser Origin enforcement. A later tested Functions deployment and fresh native binary are required. Root dependency/lock reconciliation, strict tests/typecheck, clean CNG/native/EAS builds and real-device camera/accessibility QA remain deferred.

See `PHASE-2H-NATIVE-CAMERA-SCANNER.md` and `evidence/phase2h/native-camera-scanner.json`.

## Current exact next checkpoint

**Historical:** Phase 2G source implementation was completed after being resumed following Phase 2I. Phase 2H and Phase 2I remained preserved. Phase 2J and Phase 2K were subsequently implemented; the full Phase 2A–2K audit at the top of this file is the current checkpoint. All deferred formal dependency/native/device/external/performance/privacy evidence remains open.

See `PHASE-2G-NATIVE-CHARTS.md` and `evidence/phase2g/native-charts.json`.

**Phase 2D native keyboard/forms/sheets/composers source architecture is implemented as of 2026-09-12 and accepted for migration sequencing at the code-audit level only. Formal Phase 2A/2B external/native evidence plus Phase 2C/2D dependency/native runtime evidence remain open.**

The earlier statement that Phase 2B was blocked until formal Phase 2A closure is superseded by the user's later explicit sequencing approval and the actual accepted Phase 2B–2D source implementation. Do not use that stale condition to roll back later accepted source work.

For the current development approach, source/code audits are the active sequencing evidence while broader dependency-backed, CNG, Mac/EAS and real-device validation is intentionally deferred until the user chooses a substantial validation checkpoint. Deferred checks remain recorded as pending and must never be rewritten as passes.

Phase 2D establishes the native Gesture Handler/Keyboard Controller runtime boundary, native TextInput intent/autofill defaults, keyboard-aware form/composer scrolling, Reanimated handle-only sheet dismissal, platform date/time field ownership and keyboard-aware tab behavior. See `PHASE-2D-KEYBOARD-FORMS-COMPOSERS.md`. That historical stop boundary is superseded by the later explicit Phase 2E authorization recorded above.

## 2026-09-13 — native validation infrastructure corrective checkpoint

- Direct Expo SDK 57 patch alignment: Workflow 1 confirmed clean install, typecheck, web export, variants/forward validation, and `expo install --check` PASS.
- Nested Expo CLI lock resolution: corrected from `57.0.23` to `57.0.24`, matching the current `expo@57.0.22` dependency range `^57.0.24`; pending clean Workflow 1 replay.
- Isolated CNG prebuild harness: corrected to copy repository-owned `plugins/` so `withRevenueCatAndroidLaunchMode.cjs` is available in the temporary prebuild workspace; pending development prebuild replay.
- No generated root `ios/` or `android/` is accepted into source control. Phase 2L remains blocked pending remaining validation gates.

## 2026-09-13 — Android scheme / RevenueCat launch-mode corrective checkpoint

- Isolated development CNG generation: **PASS before scheme hardening**, with `app.fitmacros.app.dev` generated and root `ios/` / `android/` left absent.
- Expo warning exposed a real compatibility gap: built-in Android scheme injection requires `singleTask`, while RevenueCat requires `standard`/`singleTop`.
- Corrective implemented: the existing RevenueCat CNG plugin now preserves `singleTop` and explicitly adds the configured fitmacros custom scheme filter.
- Prebuild validator strengthened: generated Android manifest must contain both `singleTop` and the expected variant scheme before the gate passes.
- Acceptance state: **source corrective implemented; Workflow 1 isolated prebuild replay pending**.
- Phase 2L: **blocked**.

## 2026-09-14 — Phase 2 final source-completion checkpoint

**Checkpoint:** `phase2_source_implementation_complete_release_gate_open`  
**Classification:** SOURCE IMPLEMENTATION COMPLETE — Phase 2M release evidence open

- Phase 2A–2L source implementation and Increment 2 first-release parity remain protected by the aggregate source gate.
- Phase 2M now owns Maestro smoke-flow source for auth entry, authenticated core navigation, Profile/account, representative integration, camera-permission and Android offline-shell surfaces.
- Phase 2M now owns a machine-readable final evidence ledger plus a fail-closed executable release gate.
- `migration:phase2m:e2e:source:validate` — **PASS**.
- `migration:phase2a2m:source:validate` — **PASS**.
- Clean dependency install in this AI environment — **BLOCKED** by npm registry DNS `EAI_AGAIN`; partial `node_modules` removed.
- `migration:phase2m:release:gate` — **OPEN by design**, with 17 required evidence rows still blocked/deferred after source validation.
- No Firebase deployment, EAS submission, store mutation or production submission was performed.

