# fitmacros auth provider status

Updated: 2026-06-28

## Current status

The browser/PWA auth layer is still popup-first for Google sign-in in normal browser and installed PWA sessions.

The Capacitor native auth foundation is implemented for Google sign-in. Firebase iOS and Android app registration files are present in the repo, and local iOS simulator / Android emulator Google sign-in has been verified after Phase 2B. Native auth remains blocked for release until real-device QA and store-release checks pass.

## Current implemented providers

- Google sign-in has two shared auth-layer paths:
  - browser/PWA sessions use Firebase Web Auth popup-first behavior
  - Capacitor native sessions use the native Google bridge, then sign in to the existing Firebase JS Auth layer with the returned Google ID token
- Facebook sign-in has repo-side support and still requires external Firebase/Meta configuration before production validation.
- Email magic-link sign-in has repo-side support through the app's branded email/link flow and still requires external configuration and deployment validation.

## Current Google behavior

- normal browsers use Firebase popup sign-in
- installed PWA sessions also use popup sign-in
- popup failures do not silently fall back to same-tab redirect
- Capacitor native sessions use the native Google bridge instead of Firebase Web Auth popup/redirect
- embedded/in-app WebViews outside the trusted Capacitor runtime remain blocked with browser guidance
- legacy redirect cleanup remains in auth bootstrap to clear old pending redirect state safely

The native bridge keeps Firebase JS Auth as the app source of truth. Native Google sign-in returns a Google ID token, then the app creates a Firebase Google credential and calls `signInWithCredential` through the shared Firebase auth layer.

See `../firebase/google-auth-redirect-domain.md` for Firebase/Google web-domain setup and retest steps.

## What not to change for web/PWA Google popup issues

Do not change these areas unless a separate verified issue requires it:

- Firebase Functions
- Firestore rules
- Storage rules
- Firestore indexes
- onboarding
- billing
- ads/analytics
- scanner/camera
- food logging/templates
- profile logic
- Capacitor/native platform setup beyond approved native-auth phases

## Native auth release blocker

Do not assume the native bridge is store-ready just because the repo-side code and Firebase app files are present. Current verified repo-side/native-config state:

1. Firebase iOS app registration for bundle ID `app.fitmacros.app` is represented by `ios/App/App/GoogleService-Info.plist`.
2. Firebase Android app registration for package ID `app.fitmacros.app` is represented by `android/app/google-services.json`.
3. iOS `Info.plist` includes the Google reversed client ID URL scheme from `GoogleService-Info.plist`.
4. Google sign-in provider must remain enabled in Firebase Authentication.
5. Android SHA-1 and SHA-256 fingerprints still need to be verified for the actual debug/release signing keys.
6. Sign-in and sign-out have local iOS simulator / Android emulator verification after Phase 2B, but still need real-device QA before TestFlight or Google Play internal testing.

Native auth remains blocked for release until those validation items pass.

## 2026-06-28 native guest startup fallback

The Capacitor iOS simulator reached the public login screen after `src/stores/authStore.js` resolved unauthenticated native startup through the native-only guest auth-ready timeout fallback.

This fallback is intentionally narrow:

- it applies only to native WebView protocols such as Capacitor/Ionic
- it only resolves guest startup when no user has been observed
- it does not replace the native Google bridge
- it does not change browser/PWA Google popup behavior

## 2026-06-28 native Google bridge foundation

Implemented repo-side foundation:

- `@capacitor-firebase/authentication` is installed.
- `capacitor.config.json` enables `FirebaseAuthentication` with `skipNativeAuth: true` and `providers: ["google.com"]`.
- `src/lib/firebase/nativeGoogleAuth.js` owns native plugin loading, Google sign-in, Google ID-token validation, Firebase JS credential creation, and native plugin sign-out.
- `src/lib/firebase/auth.js` routes only Capacitor native Google sign-in to the native bridge; all browser/PWA Google sign-in remains popup-first.
- `src/lib/pwa/isPwaContext.js` exposes Capacitor-native detection for shared route/auth helpers.
- `src/stores/authStore.js` handles native Google login state, analytics method tracking, and mobile-specific error copy.

The bridge is intentionally isolated to the shared auth layer so login UI, onboarding, profile bootstrap, and Firestore access continue to use the existing Firebase JS Auth state.

## 2026-06-28 native Google hang fix

The native bridge now avoids returning the Capacitor `FirebaseAuthentication` plugin proxy directly from an async loader. Capacitor plugin proxies can be mistaken for Promise-like objects during async return resolution, which causes JavaScript to probe `.then`; inside Capacitor this becomes a native plugin call and can surface as `FirebaseAuthentication.then() is not implemented on ios`.

The loader now returns a plain wrapper object containing the plugin. The native sign-in call also has a 120-second timeout that rejects with `auth/native-google-timeout`, allowing the auth store to reset `googleLoginInProgress`, clear the active provider handoff state, log/report the error, and show mobile-specific retry copy instead of leaving the login button stuck on `Connecting...`.

Local iOS simulator logs then confirmed a second return-to-app blocker: Google could return `credential.idToken` to JavaScript while the app stayed on `Connecting...` during the Firebase JS credential handoff. The bridge now also wraps `signInWithCredential` in a 45-second timeout using `auth/native-google-firebase-timeout`, so the login UI can recover if Firebase JS Auth does not finish accepting the returned native Google token.

The iOS native app delegate now calls `FirebaseApp.configure()` at launch when the default native Firebase app has not been configured yet. This removes the FirebaseCore startup warning from the native Firebase Authentication plugin path while preserving Firebase JS Auth as the app source of truth.

Browser/PWA Google sign-in remains popup-first and unchanged. Firebase JS Auth remains the app source of truth after native Google returns an ID token.


## 2026-06-29 native Web Auth dependency isolation follow-up

Local iOS simulator testing confirmed that native Google could return a Google credential to JavaScript, then the app recovered with `auth/native-google-firebase-timeout` instead of hanging forever. This means the native provider step is working and the remaining blocker is the Firebase JS Auth credential handoff inside the Capacitor WebView.

The auth client now uses separate initialization branches. Browser/PWA sessions restore `popupRedirectResolver: browserPopupRedirectResolver` during Firebase Web Auth initialization, matching the last known working browser/PWA popup behavior. Capacitor native sessions still initialize Firebase JS Auth with persistence dependencies only and route Google sign-in through the native bridge, keeping native credential handoff separate from popup/redirect browser machinery.

The native Google bridge also forwards both the returned Google ID token and access token into `GoogleAuthProvider.credential(...)` when both are available. This keeps Firebase JS Auth as the source of truth while giving the web credential handoff the fullest provider token set returned by the native Google flow.

The local native handoff now includes repo scripts for backup/sync and backup restore so the local Mac repo can be updated from a delivered ZIP without manual folder replacement.

## 2026-06-30 native provider readiness checkpoint

Google native sign-in is verified on iOS simulator and Android emulator.

This does not make every auth provider native-ready. The current provider policy is:

- Google remains enabled in native sessions.
- Facebook remains browser-supported and is now visible in native sessions for pre-release testing, but it is not verified or release-ready until Firebase/Meta native setup and device QA pass.
- Email magic link remains browser-supported and is now visible in native sessions for pre-release testing. Native requests use the secure production HTTPS login return URL, but direct return-to-app handling is not implemented yet.

The login screen keeps Facebook and email-link actions available inside the mobile app only for testability. Browser/PWA Facebook and email-link flows remain unchanged.

See `native-auth-provider-readiness.md` for the current provider matrix.


## 2026-07-01 native auth hardening checkpoint

Phase 2 keeps the native Google bridge isolated to Capacitor sessions and hardens startup after local native logs showed Firebase JS Auth attempting browser redirect-result resolution at `capacitor://localhost`.

Implemented checkpoint:

- `resolveGoogleRedirectSignInResult()` now skips Firebase Web redirect resolution inside Capacitor native sessions, clears stale pending Google redirect state, waits briefly for Firebase JS Auth restoration, and returns `null`.
- Browser/PWA Google sign-in remains popup-first and unchanged.
- The iOS app delegate now configures native Firebase through an idempotent helper that explicitly loads bundled `GoogleService-Info.plist` into `FirebaseOptions` before falling back to `FirebaseApp.configure()`.
- `native:phase2:validate` guards the Phase 2 native auth checkpoint.

Facebook remains testing-only in native sessions. Email magic link remains testing-only in native sessions. Google native auth must be retested from the new ZIP on iOS simulator/device and Android emulator/device before moving to the next native phase.

## 2026-07-01 Phase 2B iOS native Firebase init correction

Local iOS retesting confirmed that native Google sign-in reaches the Capacitor Firebase Authentication plugin and returns a Google credential payload to JavaScript. The remaining native-auth startup issue was the Firebase Core `No app has been configured yet` message during iOS startup.

The app delegate now uses its own static `didConfigureNativeFirebaseApp` guard instead of querying Firebase native app state before configuration. This keeps native Firebase initialization explicit while avoiding lookup calls that can emit startup warnings before configuration has run.

Browser/PWA Google sign-in remains popup-first and unchanged. Android auth behavior is unchanged. Facebook and email magic link remain testing-only in native sessions.


## 2026-07-01 Phase 3 native shell carry-forward

Phase 3 preserves the Phase 2B native Google auth flow and adds only shared shell hardening for safe-area, keyboard, and mobile composer chrome behavior. Browser/PWA Google sign-in remains popup-first. Facebook and email magic link remain testing-only on native.
