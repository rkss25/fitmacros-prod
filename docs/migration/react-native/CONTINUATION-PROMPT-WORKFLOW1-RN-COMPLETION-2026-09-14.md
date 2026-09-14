# fitmacros - React Native completion continuation prompt

Continue the existing **fitmacros** Universal React Native migration from the latest attached full repository ZIP and the authoritative migration master plan PDF.

This is a continuation, not a restart. The user wants to use the office/StackBlitz session to **finish the remaining source implementation first**, with strong emphasis on code audit and React Native-first correctness. Native runtime/device/provider/store validation and required external configuration will be resumed later at home under Workflow 2.

## Source of truth

1. Latest attached complete repository ZIP from this handoff.
2. Any explicit user-approved changes made after that ZIP in the new session.
3. The authoritative Universal React Native Migration Master Plan for architecture, phase scope, platform boundaries and release gates.
4. Current code/tests for exact behavior.

Never roll back approved work, restore older Vite/Capacitor ownership, reconstruct from stale branches, or re-implement functionality that already exists.

## Active workflow

Use **Workflow 1 - StackBlitz/GitHub-backed development**.

The user explicitly authorizes continued source implementation even though native/runtime validation is paused. Treat this as a sequencing override of the older "stop before Phase 2L" validation checkpoint. It does **not** convert deferred checks into PASS.

Daytime goal: reach the strongest honest **implementation-complete / validation-deferred** React Native checkpoint possible before going home.

Do not spend this session on Mac-only native install/simulator/device work.

## Required first actions - audit before coding

Before any significant source change:

1. Read `AGENTS.md`.
2. Read `docs/dev-rule/development-session-rules.md` and `docs/dev-rule/development-workflows.md`.
3. Read `docs/migration/react-native/MASTER-PLAN.md`, especially Phase 2L, Phase 2M, feature parity requirements and validation philosophy.
4. Read:
   - `docs/migration/react-native/WORKFLOW1-REACT-NATIVE-COMPLETION-AUDIT-2026-09-14.md`
   - `docs/migration/react-native/STATUS.md`
   - `docs/migration/react-native/CHECKPOINTS.md`
   - `docs/migration/react-native/VALIDATION-MATRIX.md`
   - `docs/migration/react-native/RISK-REGISTER.md`
   - `docs/migration/react-native/POST-PHASE2K-STAGE6-VALIDATION-AUDIT-2026-09-13.md`
5. Inspect the actual current implementation. Do not blindly repeat an old audit finding.
6. Identify what is already implemented, partially implemented, intentionally web-focused, genuinely missing, intentionally deferred, and risky to touch.
7. Provide the required verified status and minimal safe implementation plan before significant code mutation.

## Current verified baseline - preserve it

Phase 2A through Phase 2K source implementations are accepted for migration sequencing.

Preserve these established facts and correctives:

- Expo SDK 57 / React Native / React Native Web / Expo Router own the active frontend.
- Vercel publishes Expo static web output; do not restore Vite as the active application runtime.
- CNG owns generated `ios/` / `android/`; root native projects are not source of truth.
- aggregate `migration:phase2a2k:source:validate` passes at this handoff.
- repository hygiene and Expo-forward architecture validators pass.
- Phase 1L source compile-gate validator passes.
- Phase 1M source validator passes while correctly leaving runtime evidence open.
- Functions 133/133 and Firestore rules 43/43 were previously proven; no Firebase deployment was performed.
- real iOS `fitmacrosdev` application compile is PASS.
- real Android `:app:assembleDebug` compile is PASS.
- Android AVD `Medium_Phone` boot evidence exists; APK install/route smoke is still pending.
- `react-native-google-mobile-ads` remains pinned exactly to `16.3.4` for Expo SDK 57/Kotlin compatibility.
- the isolated native compile harness must copy `config/firebase/` and `plugins/`.
- iOS compile validation must use exact app scheme `fitmacrosdev`, not an arbitrary Pods scheme.
- the original Mac repo path must not be moved because of Expo's path-with-spaces issue; use the disposable no-space validation copy only during Workflow 2.
- do not opportunistically run `npm audit fix` or `--force`.

## Primary development objective - finish remaining React Native source work

### Phase 2L

Read the master plan literally. Phase 2L is **Offline, background and future health integration**.

The master plan says:

- native offline behavior belongs to RNFirebase Firestore persistence/local state, not the PWA service-worker model;
- background processing is added only for a real product requirement;
- HealthKit/Health Connect, widgets, Live Activities, Apple Watch and Wear OS are later capabilities;
- speculative future integrations must not block first mobile release.

Therefore:

- do not add speculative background-task libraries;
- do not add HealthKit/Health Connect/watch/widget/Live Activity features unless the user explicitly asks;
- audit real offline/network-loss requirements and implement only what the current product needs for first release;
- if the correct result is "no additional source dependency required; validate RNFirebase/native recovery later," document that instead of inventing code.

### Remaining parity/source gaps to audit and complete

Current source still contains compile-safe pending members in `src/data/firebase/nativeFirebasePending.ts` for:

- Brain memory
- profile images/avatar
- session warmup
- usage quota
- admin claims
- account lifecycle
- admin API

Do not blindly implement all of them. Trace real native consumers first.

High-priority parity questions:

1. **Profile image/avatar:** web Profile has real avatar/photo behavior; native Profile currently does not. Determine the correct native/shared implementation and close required first-release parity.
2. **Account lifecycle:** classify and implement native account deletion/status/restore if required for first mobile release.
3. **Brain memory:** verify whether native Brain runtime needs persisted memory and activate the correct repository seam if required.
4. **Session warmup:** verify native auth/session lifecycle consumers before implementing.
5. **Usage quota:** preserve backend authority; do not copy browser `localStorage` behavior into native. Implement a native/shared path only if actual native consumers require it.
6. **Admin claims/admin API:** native Admin is intentionally web-focused today. The master plan allows platform specialization; do not build a native admin console unless product parity actually requires it.

### Consent architecture corrective

`src/platform/consent/consentService.native.ts` still declares a pending/unavailable native service even though Phase 2J's actual native consent runtime is active through `useConsentPreferences.native`, AsyncStorage, Firestore preference persistence and native Profile controls.

Reconcile or deprecate that stale service seam. Do not create duplicate consent state or business rules.

### Profile/account parity

Audit `ProfileNativeScreen` against the web Profile and More/account flows. Keep business logic/store/domain ownership shared. Native UI should use React Native primitives/components and platform services, not port DOM/CSS components.

### Web-focused utility routes

Admin/Wiki may remain intentional web-focused native routes that open fitmacros.app. Do not treat this as a bug unless the master plan/current product requires native parity there.

## Phase 2M source preparation

After the remaining source gaps are closed, prepare the repository for Phase 2M but do **not** mark Phase 2M passed.

Workflow 1 may:

- add/strengthen source validators and focused tests for newly activated native repositories;
- ensure release configuration fails closed when mandatory values are absent;
- remove genuine user-facing migration placeholders from normal product flows;
- update privacy/release/checkpoint docs;
- keep web/PWA regression tests green;
- produce a complete implementation handoff for Workflow 2.

Workflow 1 cannot prove:

- native install/launch behavior;
- real-device behavior;
- VoiceOver/TalkBack and device accessibility;
- store products/transactions;
- push credentials/delivery;
- signing/deep-link association;
- live AdMob/UMP/ATT behavior;
- TestFlight/Play internal testing;
- final production release readiness.

## Validation approach during office development

Maximize code-based validation after each approved implementation:

- phase-specific source validator(s);
- focused tests for touched domain/store/platform/feature code;
- aggregate `npm run migration:phase2a2k:source:validate` or the newer aggregate validator if Phase 2L adds one;
- `npm run expo:typecheck` when dependencies are available;
- repository architecture/boundary tests;
- `npm run expo:forward:validate`;
- `npm run repo:hygiene:validate`;
- web/static export/build regression when touched boundaries can affect web;
- config/CNG source validators that are honest in the current environment.

Use exact truth labels:

- PASS = actually passed
- FAIL = actually failed
- BLOCKED = verified blocker
- DEFERRED - Workflow 2 = needs Mac/native/device environment
- IMPLEMENTED - runtime validation deferred = source exists but native runtime proof is still open

## Delivery rules

For every implementation handoff:

1. **SECTION 1 - Current verified status**
2. **SECTION 2 - Minimal safe implementation plan**
3. **SECTION 3 - Delivery**
4. **SECTION 4 - Change explanation**

Deliver a **complete updated repository ZIP**, not patches. Preserve folder structure. Exclude transient `node_modules`, `dist`, `.expo` and generated root `ios`/`android`. Preserve repository-owned `.env`, `.env.*`, Firebase/native config and documentation unless explicitly told otherwise.

Update migration/hardening docs and `CHANGELOG.md` for accepted changes.

Small fix means small fix. No unrelated refactor.

## Workflow 2 queue for tonight

When the user gets home, validate the **newest daytime repository**, not the old Stage 6 copy.

Resume with:

1. Android preserved compile artifact;
2. install `app-debug.apk` to `Medium_Phone`;
3. verify `app.fitmacros.app.dev`;
4. start Metro/dev client;
5. `npm run native:smoke:android -- /today` and inspect actual emulator behavior;
6. equivalent iOS Simulator install/launch smoke;
7. EAS development builds/credentials;
8. real-device QA;
9. signing/deep-link/provider/store/privacy configuration;
10. RevenueCat purchase/restore/webhook verification;
11. Expo Notifications/APNs/FCM verification;
12. Analytics/Crashlytics consent-aware delivery;
13. AdMob live/UMP/ATT/test-device/privacy verification;
14. Firebase deployment only after explicit user authorization, then post-deploy verification;
15. TestFlight / Play internal testing;
16. Phase 2M final evidence gate.

For Workflow 2, use the user's existing GitHub-linked Mac repository and the existing disposable no-space native validation copy already established in the prior Stage 6 handoff. Never commit from the disposable validation copy.

## Final intent

Finish the remaining **development/source implementation** first. Keep the architecture universal and React Native-first, preserve all approved web/PWA behavior, close only verified native parity gaps, and leave native runtime/external configuration claims honest. Once source development is complete, the user will switch to Workflow 2 at home for the accumulated validation/configuration/release campaign.
