# fitmacros Capacitor native baseline

Updated: 2026-06-28

## Purpose

This document records the repo-side Capacitor baseline shell and native Google auth bridge foundation for the React + Vite + Firebase app.

This phase adds and maintains a Capacitor shell around the existing web app. It is not a React Native migration, not a redesign, and not a replacement for current PWA/browser deployment.

## Implemented baseline

- Capacitor dependencies are installed in the repo:
  - `@capacitor/core`
  - `@capacitor/cli`
  - `@capacitor/ios`
  - `@capacitor/android`
- `@capacitor-firebase/authentication` is installed for native Firebase/Google sign-in support.
- `capacitor.config.json` is present at the repo root.
- The current app identifier is `app.fitmacros.app`.
- The current app name is lowercase `fitmacros`.
- `webDir` is `dist`, matching the Vite production build output.
- `FirebaseAuthentication` is configured with `skipNativeAuth: true` and `providers: ["google.com"]` so the native provider can return a token while Firebase JS Auth remains the app source of truth.
- `ios/App/App/AppDelegate.swift` initializes the native Firebase app with `FirebaseApp.configure()` when the default native Firebase app has not been configured yet.
- `ios/` and `android/` platform folders were generated with Capacitor.
- `src/lib/pwa/isPwaContext.js` treats Capacitor native runtime as app context through the shared native-context helper.
- Package scripts were added for build-before-sync and local native opening.
- `npm run capacitor:validate` validates the baseline package/config/platform/native-auth-bridge contract.

## Preserved workflows

The normal browser/PWA flow remains unchanged:

```bash
npm run dev
npm run build
```

Vercel/GitHub frontend deployment remains the browser/PWA deployment path.

Capacitor sync is only needed after web/native changes when preparing native projects locally.

## Repo commands

Run from the repo root:

```bash
npm ci
npm run build
npm run capacitor:validate
npm run cap:sync
```

`npm run cap:sync` runs `npm run build` first, then `npx cap sync`.

Use platform-specific sync when only one native platform is needed:

```bash
npm run cap:sync:ios
npm run cap:sync:android
```

## macOS/Xcode-only iOS workflow

These commands require macOS with Xcode and Xcode Command Line Tools installed:

```bash
npm ci
npm run cap:sync:ios
npm run cap:open:ios
```

Then in Xcode:

1. Open `ios/App/App.xcodeproj` if the command did not open it automatically.
2. Confirm bundle identifier `app.fitmacros.app`.
3. Choose the Apple Developer Team for signing.
4. Replace placeholder app icons and splash assets before store submission.
5. Confirm `ios/App/App/GoogleService-Info.plist` is present and included in the Xcode App target.
6. Confirm the iOS URL scheme / reversed client ID remains present in `Info.plist`.
7. Add required iOS permission descriptions before testing camera/scanner flows on a real device.
8. Build on simulator first, then on a real iPhone.
9. Do not submit TestFlight until native Google sign-in and sign-out are device-tested.

## Android Studio workflow

These commands require Android Studio and a working Android SDK/Gradle environment:

```bash
npm ci
npm run cap:sync:android
npm run cap:open:android
```

Then in Android Studio:

1. Let Gradle sync finish.
2. Confirm application ID `app.fitmacros.app`.
3. Replace placeholder app icons and splash assets before store submission.
4. Configure signing only when preparing internal testing or release builds.
5. Confirm `android/app/google-services.json` is present.
6. Add or verify SHA-1 and SHA-256 fingerprints in the Firebase Android app for the active debug/release signing keys.
7. Add required Android permissions before testing camera/scanner flows on a real device.
8. Build on emulator first, then on a real Android phone.
9. Do not upload to Play internal testing until native Google sign-in and sign-out are device-tested.

## Native auth remains blocked for release

The repo-side native Google bridge foundation is implemented, but native auth remains blocked for release until external Firebase/native configuration and device QA pass.

Current architecture:

1. Browser/PWA sessions keep Firebase Web Auth popup-first Google sign-in.
2. Capacitor native sessions call the native Google provider through `@capacitor-firebase/authentication`.
3. The returned Google ID token is converted to a Firebase JS credential.
4. The existing Firebase JS Auth user remains the app source of truth for auth store, profile bootstrap, onboarding, and Firestore security rules.
5. Logout clears Firebase JS Auth and then calls the native plugin sign-out path.

Required native-auth follow-up:

- verify Google sign-in provider remains enabled in Firebase Authentication
- verify OAuth client IDs match the Firebase native app files
- verify Android SHA signing fingerprints for debug/release keys
- local iOS simulator/native sign-in retest after sync, including slow Google verification/passkey/recovery-email paths
- Android emulator native sign-in retest after sync
- real-device sign-in, sign-out, refresh, resume, and failed-login QA

Native auth remains blocked for release until those items are complete.


## 2026-06-28 slow Google verification timeout adjustment

Xcode logs from local iOS simulator testing confirmed that Google can return a valid `credential.idToken` after a passkey/recovery-email verification flow, but the previous 20-second app-side timeout could fire first. That caused the auth store to report a timeout and ignore the late native result.

The native Google auth timeout is now 120 seconds. This keeps a fail-safe for true native plugin stalls while allowing slower Google verification challenges to finish and continue into the existing Firebase JS Auth `signInWithCredential` path.

## Native camera remains deferred

The current shared web camera/scanner path remains untouched. The baseline native shell should be tested with the existing camera path first.

Do not add a native camera plugin or custom native camera bridge unless real device testing proves it is needed. If it is needed later, the bridge should be shared and should preserve the existing `CameraComposerView` / `InAppCameraPanel` ownership instead of adding screen-specific camera logic.

## Not completed yet

- No App Store or Google Play signing/release work was completed.
- No real-device iPhone or Android auth result was claimed in this environment.
- No native camera plugin or camera bridge was added.
- No iOS or Android native build was claimed in this environment.
- Android SHA signing fingerprints and final device QA still need to be verified locally.

## Validation

Run where available:

```bash
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run build
npm run seo:validate
npm run pwa:runtime
npm run pwa:screen-access
npm run install:validate
npm run overlay:validate
npm run mobile:validate
npm run baseline:validate
npm run capacitor:validate
```

Native build validation must happen locally:

- iOS: macOS + Xcode
- Android: Android Studio + Android SDK/Gradle

## 2026-06-28 local iOS simulator startup note

A local iOS simulator smoke test confirmed that the Capacitor shell can open the app and reach the public login screen after unauthenticated native startup is allowed to resolve.

The current auth store contains a native-only guest startup fallback for the case where Firebase Auth does not emit the initial unauthenticated state inside the Capacitor WebView. This fallback is not a native sign-in implementation; it only prevents guest startup from staying forever on the branded loader.

Native Google/Firebase sign-in remains a separate release blocker before TestFlight or Google Play internal testing until the repo-side bridge is configured and verified on real devices.

## 2026-06-28 native auth timeout guards

The Capacitor native Google bridge includes fail-safe timeouts for both native-provider response and Firebase JS credential handoff. If the native plugin does not return or reject within 120 seconds, the shared auth layer rejects with `auth/native-google-timeout` so UI state can recover. If Google returns an ID token but Firebase JS Auth does not finish `signInWithCredential` within 45 seconds, the shared auth layer rejects with `auth/native-google-firebase-timeout`.

The iOS app delegate also initializes the native Firebase app at launch with `FirebaseApp.configure()` when needed, which is required by the native Firebase Authentication plugin path and removes the FirebaseCore startup warning. These guards are intentionally scoped to the native Google branch and do not change browser/PWA popup behavior.


## 2026-06-29 local native sync helpers and Firebase JS handoff follow-up

The local native workflow now has helper scripts for the user's Mac repo path:

```text
scripts/sync-local-native-repo-from-zip.sh
scripts/restore-local-native-repo-backup.sh
```

The sync helper backs up the current local native repo, extracts a delivered full repo ZIP, replaces the local repo while preserving `.git`, installs root and Functions dependencies separately, runs validation/build/mobile/Capacitor checks, removes generated root `dist`, cleans Xcode build state, and opens iOS. The restore helper can roll back to the newest backup by default or to a specific backup folder.

The native Google bridge remains Firebase JS Auth source-of-truth. The Firebase Auth client keeps separate browser/PWA and Capacitor native initialization branches: browser/PWA sessions restore the Firebase browser popup/redirect resolver during Web Auth initialization, while Capacitor native sessions omit that resolver and route Google sign-in through the native bridge.

## 2026-06-30 native iOS/Android verification and tooling hardening

Local native testing verified Google sign-in on both iOS simulator and Android emulator. Android verification required creating/using the local debug keystore, adding the debug SHA fingerprints to Firebase, refreshing `android/app/google-services.json`, rebuilding, syncing Capacitor, and running the Android app again.

Native release remains blocked until full provider/device QA passes. Specifically:

- iOS and Android real-device Google login/logout/session QA still needs to pass.
- Facebook is visible in native for pre-release testing, but remains unverified and release-blocked until native setup and provider QA pass.
- Email magic-link sign-in is visible in native for pre-release testing. It uses a secure production HTTPS login return URL, but remains release-blocked until deep-link/app-link return handling is implemented and verified.
- Release/Play App Signing fingerprints still need to be added for store-distributed Android builds.

The local ZIP sync helper now detects `ios/App/App.xcworkspace` and `ios/App/App.xcodeproj` instead of assuming only an Xcode workspace exists. The iOS clean step is non-fatal so a successful repo sync/build/cap sync is not lost because of local Xcode project-layout differences.

`npm run native:validate` now checks the native readiness contract, including Capacitor config, native Firebase files, iOS/Android platform files, bundled public assets after `cap:sync`, native Google bridge ownership, and the current native provider testability policy for Facebook/email-link providers.


## 2026-07-01 Phase 0/1 native foundation guardrails

The Native App Readiness / Capacitor Development Audit Phase 0/1 checkpoint is implemented as validation and workflow hardening only. Runtime app behavior, Firebase/Auth behavior, billing, ads, analytics, onboarding persistence, simulator math, food logging, profile logic, route behavior, shared UI behavior, and native provider behavior were intentionally left unchanged.

New guardrail:

```bash
npm run native:phase01:validate
```

This command chains the existing generated-artifact, Capacitor baseline, and native readiness validators, then runs the Phase 0/1 foundation validator. The Phase 0/1 validator checks that:

- build-before-sync Capacitor package scripts remain intact
- root, iOS-bundled, and Android-bundled Capacitor configs remain aligned
- iOS and Android bundled public asset file lists remain in sync
- native Firebase config files remain present
- iOS keeps the reversed Google client URL scheme from `GoogleService-Info.plist`
- Android keeps the Capacitor shell internet permission
- local native sync and restore helpers preserve backup, `.git`, generated-artifact exclusion, native Firebase config verification, validation, build, `cap:sync`, and root `dist` cleanup behavior
- active mobile docs keep the Phase 0/1 release boundaries visible

The local ZIP sync helper now runs this guardrail before build and again after `cap:sync` plus root `dist` cleanup. `npm run cap:sync` remains local-native workflow work; do not use it as a normal StackBlitz/browser-office step.

See `native-phase-0-1-foundation.md` for the exact manual validation sequence and what remains blocked for later phases.


## 2026-07-01 Phase 2 native auth checkpoint

Native auth hardening now includes `npm run native:phase2:validate`. Capacitor native sessions skip Firebase Web redirect-result resolution and iOS native Firebase initialization explicitly reads the bundled `GoogleService-Info.plist` before falling back to standard configuration.

This does not change the baseline release blocker list: native provider/device QA and store readiness are still required before TestFlight or Google Play release tracks.


## 2026-07-01 Phase 3 native UI shell checkpoint

Phase 3 native UI shell hardening is implemented as a shared-shell pass. Capacitor native sessions now enable the mobile viewport hardening layer even when emulator touch hints are incomplete, and the root document records `data-capacitor-native` plus `data-native-platform` for native-safe shell behavior.

The authenticated top and bottom navs now hide from shared CSS while the virtual keyboard is open and while a mobile BottomComposer bottom sheet is present. This keeps keyboard/composer behavior in the shared layout layer instead of adding screen-specific native hacks.

Native release remains blocked until full provider/device QA, app store assets, billing policy, and store metadata are completed.


## 2026-07-01 Phase 3C Capacitor Keyboard baseline

The native shell now includes `@capacitor/keyboard`. Capacitor config owns the native keyboard resize/backdrop settings, while `src/lib/native/capacitorKeyboardBridge.js` owns iOS accessory-bar visibility, iOS resize mode, Android soft-keyboard show requests for focused text inputs, and native keyboard show/hide event listeners.

This keeps native keyboard behavior in the Capacitor/native layer instead of relying only on browser `visualViewport` heuristics or screen-specific CSS fixes. Run `npm run cap:sync` after this dependency/config change so both iOS and Android platform projects receive the plugin update.


## 2026-07-02 Phase 4 backend compatibility baseline

The native Capacitor baseline now includes `npm run native:phase4:validate` for Firebase/backend/native compatibility. Native-compatible HTTP Functions should use the submission/public protected origin policy for `capacitor://localhost` rather than the billing-only origin policy.

Billing/Paddle remains intentionally web-only until the Phase 5 native billing and store-policy strategy is implemented.
