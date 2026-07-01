# fitmacros Native Phase 2 auth hardening

Updated: 2026-07-01

## Status

Phase 2 native auth hardening is implemented as a focused Google/native startup pass.

This pass is intentionally small. It does not make Facebook, email magic link, billing, ads, analytics, Firestore rules, Storage rules, Firebase Functions, onboarding, simulator math, food logging, profile logic, or shared UI behavior release-ready.

## Root cause verified from local native testing

The Phase 0/1 native sync flow succeeded and the app launched in both native shells. Android assembled and ran. iOS loaded the Capacitor WebView, but the startup log showed a Firebase JS Auth `auth/argument-error` during `resolve_initial_auth_result` while running at `capacitor://localhost`.

That failure came from using the browser Firebase Web redirect-result resolver during native startup. Native Google sign-in is already routed through the Capacitor Firebase Authentication bridge, so the browser redirect-result resolver has no valid job inside the native shell.

## Implemented Phase 2 fix

Firebase Web redirect resolution is skipped inside Capacitor native sessions.

The owner is `src/lib/firebase/auth.js`:

- native sessions clear any stale pending Google redirect marker
- native sessions wait briefly for Firebase JS Auth state restoration
- native sessions return `null` instead of calling Firebase Web `getRedirectResult(auth)`
- browser/PWA sessions still keep the existing popup-first Google flow and the non-native redirect cleanup path

The owner test is `src/lib/firebase/auth.test.js`, which asserts native startup does not call Firebase Web `getRedirectResult`.

## iOS native Firebase initialization hardening

The owner is `ios/App/App/AppDelegate.swift`.

The app delegate now keeps Firebase native initialization explicit and idempotent:

- it uses a local static `didConfigureNativeFirebaseApp` guard owned by the app delegate
- it does not call Firebase native lookup APIs before configuration, because those checks can emit Firebase Core startup warnings when no native app has been configured yet
- it first loads `GoogleService-Info.plist` from the app bundle and builds `FirebaseOptions`
- it configures native Firebase with those explicit options when available
- it keeps the standard `FirebaseApp.configure()` fallback

This is still scoped to the native Firebase Authentication plugin path. Firebase JS Auth remains the source of truth for the React app session after native Google returns a token.

## 2026-07-01 Phase 2B iOS retest correction

Local iOS retesting showed Google native sign-in now reaches the Capacitor Firebase Authentication plugin and returns a Google credential payload to JavaScript. The old `resolve_initial_auth_result` / `auth/argument-error` log no longer appears.

The remaining iOS log was the native Firebase Core message `No app has been configured yet`, which could still be triggered by asking Firebase whether an app exists before the app delegate performs configuration. Phase 2B changes the native Firebase initialization guard to avoid those lookup APIs entirely before configuration. The guard is now local to the app delegate and marks itself configured immediately after the explicit options path or the standard fallback path runs.

This correction does not change native Google credential handoff, browser/PWA auth, Android auth, Facebook, email magic link, Firebase backend files, or app UI behavior.

## Provider release policy after this phase

- Google remains the only provider intended for native hardening in this phase.
- Facebook remains testing-only in native sessions. Do not claim it is release-ready until Meta/Firebase native setup and device QA pass.
- Email magic link remains testing-only in native sessions. Direct return-to-app is not implemented yet.

## What was intentionally not changed

- No Firebase Functions changes.
- No Firestore rules changes.
- No Storage rules changes.
- No Firebase indexes changes.
- No billing or premium changes.
- No ads, analytics, or consent changes.
- No onboarding persistence changes.
- No simulator math, food logging, profile data, or route behavior changes.
- No shared skeleton, composer, More menu, chart popover, toast, spinner, Button, or IconButton behavior changes.
- No native deep-link, universal-link, Android App Link, Facebook native SDK, or email magic-link return-to-app implementation.

## Validation

Run after syncing this repo locally:

```bash
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run native:phase01:validate
npm run native:phase2:validate
npm run native:validate
npm run pwa:runtime
npm run pwa:validate
npm run mobile:validate
npm run build
npm run cap:sync
rm -rf dist
```

Then retest in Xcode and Android Studio:

```bash
npx cap open ios
npx cap open android
```

If the local sync helper reports an iOS DerivedData cleanup warning, close Xcode and the iOS simulator, run the sync again, then use Product → Clean Build Folder in Xcode before pressing Run. That warning is a local cleanup issue, not an Android/Capacitor build failure.

## Local native retest checklist

1. Freshly sync the ZIP using `scripts/sync-local-native-repo-from-zip.sh`.
2. Launch iOS simulator from Xcode.
3. Confirm the app loads without a `[fitmacros:error]` entry for `resolve_initial_auth_result` / `auth/argument-error`.
4. Confirm the native Firebase Core startup warning does not reappear after a clean rebuild.
5. Test Google sign-in from a logged-out state.
6. Test app relaunch while authenticated.
7. Test sign-out and relaunch while logged out.
8. Repeat Google sign-in and relaunch checks on Android emulator.

## Still blocked before release

- Real iOS device Google sign-in QA.
- Real Android device Google sign-in QA.
- Android debug/release SHA-1 and SHA-256 verification in Firebase.
- Release signing and store build validation.
- Facebook native release readiness.
- Email magic-link return-to-app design and validation.
- Native billing/IAP strategy.
