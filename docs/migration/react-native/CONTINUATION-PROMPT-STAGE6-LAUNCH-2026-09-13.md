# Continuation prompt - resume post-Phase-2K Stage 6 launch validation

Continue the existing **fitmacros** Universal React Native migration from the attached latest full repository ZIP. This is an in-progress project. Do not restart, redesign, reconstruct from older artifacts, or roll back approved work.

## SOURCE OF TRUTH - NON-NEGOTIABLE

Initial source of truth: the latest attached full repo ZIP from this handoff.  
Ongoing source of truth: that repo plus any changes explicitly approved in the new session.

The original Universal React Native Migration Master Plan dated 2026-09-03 remains authoritative for phase definitions, architecture, sequencing and gates. Repository docs operationalize it; they do not silently redefine it.

## Workflow

Use **Workflow 2 - Local Mac**.

The user's real GitHub-linked repository path is:

`$FITMACROS_REPO`

Do **not** move or rename that repository. The source path contains spaces and Expo Constants has failed during iOS native build from that path. For native compile/install validation, use the disposable no-space copy:

`$HOME/fitmacros-native-validation`

The no-space copy is validation-only. Never commit from it. The GitHub-linked repository remains source of truth.

## Required first actions

Before changing code:

1. Read `AGENTS.md`.
2. Read `docs/dev-rule/development-session-rules.md` and `docs/dev-rule/development-workflows.md`.
3. Read `docs/migration/react-native/POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md`.
4. Read `docs/migration/react-native/POST-PHASE2K-STAGE6-VALIDATION-AUDIT-2026-09-13.md`.
5. Read `docs/migration/react-native/STATUS.md`, `CHECKPOINTS.md`, and `VALIDATION-MATRIX.md`.
6. Inspect actual current code/scripts before proposing any fix.
7. Produce a verified status summary before significant changes.

## Current verified validation state

Phase 2A through Phase 2K source implementations are accepted for migration sequencing. **Do not start Phase 2L.**

Verified green/understood:

- root dependency/lock reconciliation;
- strict TypeScript: zero errors at accepted checkpoint;
- focused Phase 2B-2K tests;
- Expo web/PWA dev + static export;
- isolated development CNG prebuild;
- development identity `app.fitmacros.app.dev`;
- custom scheme `fitmacros-dev`;
- Android MainActivity `singleTop`;
- no committed root `ios/` / `android/`;
- Functions **133/133**;
- Firestore emulator/rules **43/43**, exit 0;
- real iOS development application compile **PASS** for exact `fitmacrosdev` scheme;
- exact `react-native-google-mobile-ads@16.3.4` compatibility pin validated;
- real Android development application compile **PASS**: `:app:assembleDebug`, `BUILD SUCCESSFUL in 2m 25s`, 708 actionable tasks;
- Android AVD `Medium_Phone` booted successfully and appeared as `emulator-5554`.

No Firebase deployment has been performed.

## Important corrective history - do not undo

1. `scripts/compile-expo-native-development.mjs` must copy `config/firebase/` and `plugins/` into its isolated workspace.
2. iOS compile must build the exact application scheme derived from `fitmacrosdev.xcworkspace`; never fall back to an arbitrary pod scheme such as `abseil`.
3. The GitHub-linked repo path must remain unchanged. Use the disposable no-space validation copy for native build/install work because Expo Constants fails from parent paths containing spaces.
4. `react-native-google-mobile-ads` is intentionally pinned **exactly to 16.3.4**. Do not upgrade it back to 16.5.0 or force Kotlin/Gradle/Java/Expo upgrades unless new evidence justifies a dedicated corrective. Version 16.5.0 pulled Google Mobile Ads SDK 25.4.0 with Kotlin metadata 2.3.0, incompatible with the Expo SDK 57 Kotlin 2.1.20 compiler path.
5. Do not run `npm audit fix` or `npm audit fix --force` opportunistically.

## Exact place we stopped

Android runtime preparation had begun.

`adb devices` initially had no device. The installed AVD list contained:

`Medium_Phone`

The AVD was then booted successfully and `adb devices` returned:

`emulator-5554    device`

The next APK-install block failed only because `/tmp/fitmacros-android-install-build.log` did not exist. The user had **not yet run the preserved compile command**, so `NATIVE_DIR` was empty and `/android/app/build/outputs/apk/debug/app-debug.apk` did not exist.

This is **not an application runtime failure**. Do not change app code because of it.

## First task tomorrow - Android install/launch smoke

First check whether the emulator is still running:

```bash
cd "$HOME/fitmacros-native-validation"
adb devices
```

If no emulator is present, boot `Medium_Phone` and wait for `sys.boot_completed=1`.

Then create a preserved Android build artifact:

```bash
cd "$HOME/fitmacros-native-validation"

FITMACROS_KEEP_NATIVE_COMPILE_TEMP=1   npm run native:compile:android 2>&1 | tee /tmp/fitmacros-android-install-build.log
```

Require `BUILD SUCCESSFUL` and the fitmacros Android compile-gate pass line. Then derive the preserved workspace and install the APK:

```bash
NATIVE_DIR="$(grep 'Preserving native compile workspace:' /tmp/fitmacros-android-install-build.log | tail -1 | sed 's/^.*Preserving native compile workspace: //')"

echo "$NATIVE_DIR"

APK="$NATIVE_DIR/android/app/build/outputs/apk/debug/app-debug.apk"

ls -lh "$APK"
adb install -r "$APK"
adb shell pm path app.fitmacros.app.dev
```

The package check must return a package path for `app.fitmacros.app.dev` before route smoke.

In a second terminal, from the no-space validation copy, start the development client server using the repo-owned script (`npm run expo:start`) and leave it running. In the first terminal run:

```bash
npm run native:smoke:android -- /today
```

Record both terminal output and what actually appears on the emulator. PASS requires the development app to open the expected `/today` / authentication boundary without native crash, red runtime error or missing-module failure. Do not infer success from the intent command alone.

## After Android runtime PASS

Proceed to iOS simulator install/launch evidence. The existing `native:compile:ios` helper compiles in an isolated CNG workspace and does **not** install the app; `native:smoke:ios` only opens an already-installed app. Inspect the current repo/docs/scripts and choose the smallest verified install path. Do not invent or commit generated root native projects.

Then continue with Stage 7 EAS development build evidence and later external/provider/device gates according to the validation plan.

## Still pending after Stage 6 launch

Keep these pending until real evidence exists:

- EAS project/credential/development builds;
- Android signing SHA-1 / Google OAuth and SHA-256 App Links;
- Apple Team ID/provider/associated-domain configuration;
- preview/production Firebase native registrations;
- deployed AASA / assetlinks.json;
- RevenueCat production iOS/Android keys and real store products/offering, purchase/restore/webhook propagation;
- Expo push credentials/project/device delivery;
- Analytics/Crashlytics native delivery under consent;
- AdMob live App IDs/unit IDs, UMP, ATT/IDFA, test devices and privacy declarations;
- real-device navigation, keyboard, list, motion, chart, camera, accessibility and performance QA;
- pending Firebase Functions deployment and post-deploy verification, only after explicit user authorization;
- secondary native parity review before Phase 2M: Brain memory, profile images, session warmup, usage quota, admin claims, account lifecycle/admin API, plus stale native consent adapter disposition.

## Warning debt - do not overreact

The successful Android build emitted D8/deprecation/SDK XML/NODE_ENV/provider-manifest warnings. Because the app assembled successfully, treat these as recorded warning debt, not automatic reasons to change Java, Gradle, Google Play Services, Amazon SDK, React Native or Expo. Diagnose only if a later runtime/build gate proves a concrete failure.

## Delivery / response rules

For any implementation response, use exactly:

SECTION 1 - Current verified status  
SECTION 2 - Minimal safe implementation plan  
SECTION 3 - Delivery  
SECTION 4 - Change explanation

Every repo implementation delivery must be a full updated repository ZIP with folder structure preserved. Do not provide snippets in place of full updated files. Preserve all approved work. Do not deploy Firebase/Vercel/EAS/store/provider changes without explicit authorization.
