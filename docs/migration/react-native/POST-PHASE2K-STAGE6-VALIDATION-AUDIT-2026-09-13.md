# fitmacros post-Phase-2K validation audit - Stage 6 checkpoint

Date: 2026-09-13  
Workflow: Workflow 2 - Local Mac  
Scope: accumulated Phase 2A-2K validation before Phase 2L

## Executive status

The accepted Phase 2A-2K source implementation remains intact. The validation campaign has moved materially forward: dependency/lock, strict TypeScript, focused Phase 2 tests, Expo web/PWA, isolated CNG, Functions, Firestore rules, and both real native development application compile gates are now green/understood.

This is **not** a release-complete state. Application install/launch smoke, EAS development builds, real-device QA, provider/signing/link/store/privacy evidence and any authorized Firebase deployment remain open. Phase 2L remains blocked.

## Verified passes

- Root dependency/lock reconciliation: PASS.
- Expo SDK 57 patch alignment and nested Expo CLI alignment: PASS/understood.
- Strict TypeScript: PASS, zero errors at the accepted checkpoint.
- Focused Phase 2B-2K tests: PASS.
- Expo web/PWA development and static export: PASS.
- Isolated development CNG prebuild: PASS; `app.fitmacros.app.dev`, `fitmacros-dev`, Android `singleTop`, no committed native roots.
- Functions tests: 133/133 PASS.
- Firestore emulator/rules suite: 43/43 PASS, exit 0; no deployment performed.
- iOS real development application compile: PASS in disposable no-space validation copy; exact workspace/scheme `fitmacrosdev`; `fitmacrosdev.app`; Xcode `BUILD SUCCEEDED`.
- Android dependency compatibility corrective: PASS; exact `react-native-google-mobile-ads@16.3.4` resolved from a clean install.
- Android real development application compile: PASS; `:app:assembleDebug`; Gradle `BUILD SUCCESSFUL in 2m 25s`; 708 actionable tasks; harness pass line.
- Android emulator boot: PASS; AVD `Medium_Phone` appeared as `emulator-5554`.

## Correctives discovered and resolved during validation

### Isolated native compile workspace inputs

The compile helper originally copied `app.config.ts` without the repository-owned `config/firebase/` and `plugins/` directories required by the current Expo config. The harness was corrected to carry those inputs. This was validation infrastructure, not product behavior.

### iOS scheme-selection false positive

The initial harness selected CocoaPods scheme `abseil`, so a `BUILD SUCCEEDED` result was not valid application evidence. The harness now derives the exact application scheme from the generated workspace and requires `fitmacrosdev`. The subsequent real app compile passed.

### iOS source-path spaces

Expo Constants failed from the GitHub-linked source path because parent directories contain spaces. The original repository path was deliberately **not moved**. Native validation uses a disposable no-space copy at `$HOME/fitmacros-native-validation` so Git/GitHub Desktop workflow remains stable.

### Android AdMob/Kotlin incompatibility

`react-native-google-mobile-ads` 16.5.0 resolved Google Mobile Ads Android SDK 25.4.0, whose Kotlin metadata 2.3.0 exceeded the Expo SDK 57 Kotlin 2.1.20 compiler path. The approved minimal correction pins `react-native-google-mobile-ads` exactly to 16.3.4. No broad Kotlin, Gradle, Java, Expo or React Native upgrade was introduced. Android compile then passed.

## Runtime evidence still pending

Android runtime proof is partially prepared only. `Medium_Phone` booted, but the first APK-install command referenced `/tmp/fitmacros-android-install-build.log` before a preserved compile had been run. As a result, `NATIVE_DIR` was empty and the APK path did not exist. This is a **procedural incomplete step**, not an application failure.

The next Android proof must preserve the compile workspace, install `app-debug.apk`, verify package `app.fitmacros.app.dev`, start the Expo dev client/Metro, and run `npm run native:smoke:android -- /today`. iOS simulator install/launch and `/today` smoke remain pending as a separate gate.

## Warnings observed but not promoted to blockers

The successful Android build emitted upstream/deprecation/D8/SDK-tooling warnings, including Google Play Services Auth stack-map warnings, Amazon Appstore SDK stack-map warnings, React Native/Expo deprecations, an SDK XML-version warning and a NODE_ENV notice. Because `:app:assembleDebug` completed successfully, these are tracked as warning debt rather than reasons for opportunistic Java/Gradle/dependency upgrades. `npm ci` also reports audit findings; do not run `npm audit fix` or `--force` opportunistically during migration validation.

## External/release gates still open

- Android APK install and protected-route launch smoke.
- iOS simulator install and protected-route launch smoke.
- EAS development project/credential/build evidence.
- Android signing SHA-1 / Google OAuth and SHA-256 App Links evidence.
- Apple Team ID/provider/associated-domain evidence.
- Preview/production Firebase native registrations and deployed link-association files.
- RevenueCat real platform keys/products/offering, purchase/restore and webhook propagation.
- Expo push project/credential/device delivery.
- Analytics/Crashlytics delivery under consent.
- AdMob real App IDs/unit IDs, UMP, ATT/IDFA, test-device and store-privacy verification.
- Real-device navigation, keyboard, list, motion, chart, camera, accessibility and performance QA.
- Pending Firebase backend deployment only after explicit user authorization, followed by post-deploy verification.
- Secondary native parity review before Phase 2M: Brain memory, profile images, session warmup, usage quota, admin claims, account lifecycle/admin API, and stale native consent-adapter status.

## Next-session first action

Do not start Phase 2L. Continue Stage 6 runtime proof from the disposable no-space validation copy. First establish whether `Medium_Phone` is still running with `adb devices`; boot it if needed. Then run a preserved Android compile, install the generated APK, verify `app.fitmacros.app.dev`, start Metro/dev-client and execute the `/today` smoke route. Record actual runtime behavior before moving to the iOS simulator launch gate.

## Deployment status

No Firebase deployment, Vercel production mutation, EAS submission, store submission or provider-console mutation was performed by this checkpoint.
