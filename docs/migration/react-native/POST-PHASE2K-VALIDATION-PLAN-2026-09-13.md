# fitmacros post-Phase-2K validation campaign

## Current campaign progress — 2026-09-13

Stages 1–4 are now established as green/understood at the accepted post-Phase-2K checkpoint: the root dependency graph/lock is reconciled, strict TypeScript and focused Phase 2B–2K tests pass, Expo SDK 57 patch alignment and nested CLI alignment are resolved, the deterministic Doctor findings are clean/understood, isolated development CNG generation passes, and the Expo web/PWA development + static-export replay is green. External Doctor network/API checks remain informational/inconclusive rather than repository blockers.

Stage 5 backend safety is **PASS** under Workflow 2 / Local Mac evidence. `npm --prefix functions test` passed **133/133** tests. The Firestore emulator/rules suite passed **43/43** tests with exit code 0 on Firebase CLI `15.24.0`, Node `22.23.1`, and the local Firestore emulator. The direct `npm run test:rules` wrapper currently hits an executable-bit/launch ergonomics issue for `scripts/run-firebase-cli.sh`; running the same pinned-node Vitest payload through `bash scripts/run-firebase-cli.sh emulators:exec ...` executed the authoritative suite successfully. No Firebase deployment was performed.

Stage 6 prerequisites are available on the Workflow 2 Mac: Xcode `26.6`, iOS 26.5 simulators, CocoaPods `1.16.2`, Android SDK/ADB, Node `22.23.1`, Firebase CLI `15.24.0`, and Java are present. The compile harness now carries the required `config/firebase/` and `plugins/` inputs and requires the exact generated application scheme. The real `fitmacrosdev` iOS application compile passed in a disposable no-space validation copy; the original GitHub-linked repo path remains unchanged because Expo Constants currently fails when the source path contains spaces. Android's initial Google Mobile Ads Kotlin blocker was corrected with the exact `react-native-google-mobile-ads@16.3.4` compatibility pin. A clean `npm ci` confirmed `16.3.4`, and `npm run native:compile:android` completed with Gradle **BUILD SUCCESSFUL in 2m 25s**, **708 actionable tasks**, and the fitmacros isolated-CNG pass line. **iOS compile is PASS; Android compile is PASS; app install/launch checks remain pending.**

Android launch preparation has started: AVD `Medium_Phone` booted and `adb devices` reported `emulator-5554	device`. The first APK-install command did not have a preserved native compile workspace because `/tmp/fitmacros-android-install-build.log` had not been created; therefore no APK path existed. Treat this as an incomplete procedural step, not a runtime failure.

**Next action:** resume Android launch proof first. If needed, boot `Medium_Phone`; then run `FITMACROS_KEEP_NATIVE_COMPILE_TEMP=1 npm run native:compile:android 2>&1 | tee /tmp/fitmacros-android-install-build.log`, derive the preserved workspace path, install `android/app/build/outputs/apk/debug/app-debug.apk`, verify package `app.fitmacros.app.dev`, start the dev client/Metro in a second terminal, and run `npm run native:smoke:android -- /today`. Only after Android runtime smoke is recorded should the session perform equivalent iOS simulator install/launch evidence. Do not begin Phase 2L and do not deploy Firebase merely because compile/backend gates passed. See `evidence/validation/post-phase2k-workflow2-2026-09-13.json`.

Date: 2026-09-13  
Purpose: validate the accumulated accepted Phase 2A–2K source implementation before any further migration-phase implementation.

## Stop boundary

Do not implement Phase 2L or later work until this validation campaign has been run far enough to identify and resolve repository/native blockers. Source-level sequencing acceptance remains intact, but deferred checks must not be relabeled as passed.

## Stage 0 — source identity and environment

Before mutation, record:

```bash
node -v
npm -v
sha256sum package.json package-lock.json functions/package.json functions/package-lock.json
npm run migration:phase2a2k:source:validate
```

Expected repository Node pin: `22.23.1` from `.nvmrc`/EAS profiles. Use the pinned Node line for formal results.

## Stage 1 — root dependency/lock reconciliation

The accepted `package.json` is authoritative. The old root lockfile intentionally predates 21 accepted Phase 2 runtime dependencies.

In StackBlitz/GitHub-backed Workflow 1:

```bash
npm install --registry=https://registry.npmjs.org
npm ci --registry=https://registry.npmjs.org
```

Rules:

- keep the regenerated `package-lock.json` if install succeeds;
- do not remove accepted dependencies to make the old lockfile agree;
- do not run `npm audit fix --force` opportunistically;
- record any peer/dependency conflict exactly.

Install Functions independently:

```bash
npm --prefix functions ci --registry=https://registry.npmjs.org
```

The Functions package/lock declarations are already aligned in the audit source.

## Stage 2 — dependency-backed source/tests/typecheck

Run focused source gate first:

```bash
npm run migration:phase2a2k:source:validate
```

Then run the accumulated formal dependency-backed gate:

```bash
npm run migration:phase2a2k:validate
```

If the aggregate is noisy/repetitive during triage, isolate failures using the phase test scripts already in `package.json`, then rerun the aggregate after fixes. Do not weaken validators or strict TypeScript.

Also run:

```bash
npm run expo:variants:validate
npm run expo:forward:validate
```

## Stage 3 — Expo dependency/config/CNG

```bash
npm run native:doctor
npm run native:prebuild:development
```

Interpretation:

- deterministic config/dependency findings are repository blockers;
- clearly external/network Doctor failures should be recorded, not engineered around;
- clean CNG generation does not prove native compile/launch.

Root generated `ios/`/`android/` must remain non-authoritative/transient according to CNG workflow.

## Stage 4 — web/PWA regression after dependency reconciliation

```bash
npm run web:build
npm run dev
```

Smoke at minimum:

- `/`
- `/login`
- `/today`
- `/history`
- `/quick-log`
- `/meals`
- `/insights`
- `/profile`
- `/premium`
- `/notifications`

Confirm no new console/accessibility noise in touched universal/platform boundaries. Stop the dev server when complete.

## Stage 5 — Functions and Firestore safety

Current evidence: **PASS** on 2026-09-13 under Workflow 2 / Local Mac.

- `npm --prefix functions test`: **133/133 passed**.
- Firestore emulator/rules suite: **43/43 passed**, exit code 0.
- Firebase CLI: `15.24.0`; pinned Node: `22.23.1`.
- `npm run test:rules` still exposes a wrapper executable-bit/launch ergonomics issue for `scripts/run-firebase-cli.sh`; the same authoritative pinned-node Vitest payload was executed through `bash scripts/run-firebase-cli.sh emulators:exec ...` and passed. This does not change the rules result.

Do not deploy merely because tests pass. Deployment is a separate production mutation requiring explicit authorization.

The pending backend source includes native magic-link/action settings, native Function transport used by feature/scanner paths, notification preference/token/push behavior, and related accepted Functions changes. Stage 5 proves the current source/tests; production deployment remains pending and separate.

## Stage 6 — local native compile/launch (Workflow 2 / Mac)

The synchronized Mac toolchain is available: Xcode `26.6`, iOS 26.5 simulators, CocoaPods `1.16.2`, Android SDK/ADB, Node `22.23.1`, Firebase CLI `15.24.0`, and Java.

Before the first compile replay, the isolated compile harness was corrected to copy the repository-owned `config/firebase/` and `plugins/` directories required by `app.config.ts`. This aligns the compile workspace with the already-correct isolated prebuild workspace; it does not change application/native product behavior.

Run:

```bash
npm run native:compile:ios
npm run native:compile:android
```

Record compile separately from install/launch. The iOS application compile is **PASS** and the Android application compile is **PASS** after the AdMob 16.3.4 compatibility pin. Android emulator boot is also proven (`Medium_Phone` -> `emulator-5554`), but APK install and route smoke are still pending because the first install attempt did not preserve the compile workspace/artifact. Use the preservation workflow before installing. iOS simulator install/launch remains pending. A compile pass or emulator boot must not be relabeled as application runtime proof.

## Stage 7 — EAS development builds

Verify EAS linkage/credentials without exposing secrets, then:

```bash
npx eas-cli@latest project:info
npx eas-cli@latest credentials --platform ios
npx eas-cli@latest credentials --platform android
npx eas-cli@latest build --platform ios --profile development
npx eas-cli@latest build --platform android --profile development
```

Do not submit to stores as part of validation unless separately authorized.

## Stage 8 — external provider/link configuration

Verify with real values; never guess:

- Android development signing SHA-1 for Google OAuth;
- Android SHA-256 for App Links;
- Apple Team ID / associated-domain setup;
- Firebase iOS/Android preview + production app registrations/config;
- deployed AASA + `assetlinks.json`;
- Google/Apple auth provider console state;
- `EXPO_PUBLIC_EAS_PROJECT_ID` for Expo push tokens;
- RevenueCat production iOS/Android public SDK keys and real store products/offering mapping;
- AdMob platform App IDs + five real banner unit IDs when live ads are approved;
- UMP/ATT/test-device configuration;
- native analytics/Crashlytics production collection policy and privacy disclosures.

## Stage 9 — pending Firebase deployment (explicit authorization required)

After dependency-backed Functions/rules validation passes and the user explicitly authorizes deployment:

```bash
npm run test:rules
npm --prefix functions test
npm run firebase:deploy:backend
```

Record project, deployed resources and post-deploy smoke evidence. Do not claim deployment from source ZIP contents.

## Stage 10 — real-device QA matrix

Run at minimum on one current iPhone, one representative lower/mid Android and one current Android device when available.

### Auth / lifecycle

- Google / Apple / email magic link
- cancel/failure states
- logout
- relaunch/session restore
- reinstall
- token refresh
- account switching
- Universal Links / App Links

### Core product

- onboarding + profile save
- Today read/log/delete
- History load/pagination/delete/adjustment
- Quick Log custom add
- Meals create/edit/delete/log/auto-log
- Insights ranges/charts
- Projection simulation

### Native UX

- tab state + scroll preservation
- iOS back / Android system back
- keyboard focused-field visibility
- composer long-content scroll + drag dismissal
- rotation / hardware keyboard where applicable
- list high-volume responsiveness
- haptics/reduced motion
- chart scrub vs vertical scroll

### Camera / scanner

- first permission
- denied/permanently denied + Settings return
- background/foreground
- rotation
- torch / zoom / camera facing
- duplicate barcode suppression
- meal photo capture/compress/estimate/upload/save

### Billing

- offering/product mapping
- purchase cancel/success
- app-background verification return
- restore purchases
- account switch
- relaunch/reinstall entitlement recovery
- Firebase entitlement propagation

### Notifications / analytics / crash / consent

- no startup notification prompt
- contextual permission request
- local reminder
- push token registration/unregistration
- account-alert delivery/navigation
- analytics consent on/off
- no duplicate analytics delivery
- Crashlytics preview/production capture

### Ads / privacy

- Premium suppression before ad request
- no Marketing consent -> no ad request
- UMP path
- ATT contextual timing
- test/live unit policy
- banner loading/error/layout
- VoiceOver/TalkBack labels

## Stage 11 — release-parity gap review before Phase 2L

Explicitly decide the native-release disposition of the currently pending native repository members:

- Brain memory
- profile images/avatar
- session warmup
- usage quota
- admin claims
- account lifecycle / account deletion
- admin API

Admin/Wiki may remain web-focused when product requirements allow. Other capabilities must be classified as required, intentionally server/web-only, or truly unused before the release gate.

Also reconcile the stale `src/platform/consent/consentService.native.ts` pending status with the active Phase 2J consent runtime.

## Gate to resume implementation

Only after the validation campaign produces an understood current state should the migration-control workflow determine whether Phase 2L can begin. Failures must be classified and fixed at the authoritative layer; do not continue feature implementation around unresolved native build/runtime defects.

### Stage 3 corrective checkpoint — 2026-09-13

The direct Expo SDK 57 patch alignment has passed Workflow 1 clean install, strict TypeScript, affected source checks, variants/forward validation, static web export, and `expo install --check`. Two deterministic infrastructure issues were then isolated before native generation:

1. the accepted lock still described `expo@57.0.22` as depending on `@expo/cli ^57.0.23` and resolved nested CLI `57.0.23`, while the current Expo package requires `^57.0.24`;
2. the isolated prebuild validator omitted the local `plugins/` directory, so the RevenueCat Android launch-mode config plugin could not resolve in the temporary CNG workspace.

Both are corrected without product/runtime changes. The next Stage 3 acceptance replay is intentionally narrow:

```bash
npm ci --registry=https://registry.npmjs.org
npx expo install --check
npm run native:doctor
npm run native:prebuild:development
```

Do not advance to Phase 2L from source checks alone. A successful isolated development prebuild must generate both native projects in the temporary workspace, confirm `app.fitmacros.app.dev`, clean up the workspace, and leave root `ios/` / `android/` absent.

### Stage 3 Android scheme / RevenueCat compatibility corrective — 2026-09-13

The first successful isolated development CNG generation exposed a native integration conflict rather than a generation failure: Expo's built-in Android scheme writer only appends schemes to `singleTask` activities, while RevenueCat requires the purchase-owning Activity to use `standard` or `singleTop` so external payment verification does not cancel purchases. fitmacros intentionally keeps `MainActivity` on `singleTop`.

The existing `plugins/withRevenueCatAndroidLaunchMode.cjs` now owns the matching custom-scheme intent filter in addition to launch mode. It adds the configured fitmacros scheme to `MainActivity` with `VIEW`, `DEFAULT`, and `BROWSABLE` while leaving configured HTTPS App Links untouched. `scripts/validate-expo-native-prebuild.mjs` now rejects a generated Android project unless both the expected variant scheme and `singleTop` are present.

Next Workflow 1 acceptance command:

```bash
npm ci --registry=https://registry.npmjs.org
npm run native:prebuild:development
```

A pass must confirm `app.fitmacros.app.dev`, `singleTop`, `fitmacros-dev`, clean iOS/Android generation in the temporary workspace, and no root generated native directories. Do not begin Phase 2L from source checks alone.
