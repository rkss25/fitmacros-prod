# fitmacros Capacitor native baseline

Updated: 2026-06-28

## Purpose

This document records the repo-side Capacitor baseline shell added after PWA screen-finalization, Google popup-first cleanup, and baseline stale-file cleanup. It is the current native mobile setup guide for the React + Vite + Firebase app.

This phase adds a Capacitor shell around the existing web app. It is not a React Native migration, not a redesign, and not a replacement for current PWA/browser deployment.

## Implemented in Phase 4

- Capacitor dependencies are installed in the repo:
  - `@capacitor/core`
  - `@capacitor/cli`
  - `@capacitor/ios`
  - `@capacitor/android`
- `capacitor.config.json` is present at the repo root.
- The current app identifier is `app.fitmacros.app`.
- The current app name is lowercase `fitmacros`.
- `webDir` is `dist`, matching the Vite production build output.
- `ios/` and `android/` platform folders were generated with Capacitor.
- `src/lib/pwa/isPwaContext.js` treats Capacitor native runtime as app context through `window.Capacitor?.isNativePlatform?.() === true`.
- Package scripts were added for build-before-sync and local native opening.
- `npm run capacitor:validate` validates the baseline package/config/platform contract.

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
5. Add iOS Firebase app configuration only after the native auth strategy is chosen.
6. Add required iOS permission descriptions before testing camera/scanner flows on a real device.
7. Build on simulator first, then on a real iPhone.
8. Do not submit TestFlight until native auth is implemented and device-tested.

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
5. Add Android Firebase app configuration only after the native auth strategy is chosen.
6. Add required Android permissions before testing camera/scanner flows on a real device.
7. Build on emulator first, then on a real Android phone.
8. Do not upload to Play internal testing until native auth is implemented and device-tested.

## Native auth remains blocked

Google sign-in for native iOS/Android cannot be assumed to work through the WebView. The current web/PWA Firebase popup behavior is preserved for browser and installed PWA sessions, but native release still needs one approved strategy:

1. native Firebase/Google auth bridge
2. system-browser OAuth handoff with deep-link return
3. production-ready email magic-link fallback accepted by product

Required future native-auth decisions:

- Firebase iOS app registration
- Firebase Android app registration
- OAuth client IDs
- iOS URL schemes/deep links
- Android SHA signing fingerprints
- sign-out behavior
- real-device auth QA

## Native camera remains deferred

The current shared web camera/scanner path remains untouched. The baseline native shell should be tested with the existing camera path first.

Do not add a native camera plugin or custom native camera bridge unless real device testing proves it is needed. If it is needed later, the bridge should be shared and should preserve the existing `CameraComposerView` / `InAppCameraPanel` ownership instead of adding screen-specific camera logic.

## Not completed in Phase 4

- No native Google/Firebase auth bridge was implemented.
- No system-browser OAuth/deep-link flow was implemented.
- No magic-link production fallback work was implemented.
- No native camera plugin or camera bridge was added.
- No App Store or Google Play signing/release work was completed.
- No Firebase native app configs were added.
- No iOS or Android native build was claimed in this environment.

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

Native Google/Firebase sign-in remains a separate release blocker before TestFlight or Google Play internal testing.
