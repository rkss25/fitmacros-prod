# fitmacros auth provider status

Updated: 2026-06-28

## Current status

The browser/PWA auth layer is still popup-first for Google sign-in in normal browser and installed PWA sessions.

The Capacitor native auth foundation is now implemented for Google sign-in, but native auth remains blocked for release until Firebase iOS/Android app configuration, OAuth setup, and real-device QA are completed.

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

Do not assume the native bridge is store-ready just because the repo-side code is present. Before TestFlight or Google Play internal testing, complete and verify:

1. Firebase iOS app registration for bundle ID `app.fitmacros.app`.
2. Firebase Android app registration for package ID `app.fitmacros.app`.
3. Google sign-in provider enabled in Firebase Authentication.
4. Android SHA-1 and SHA-256 fingerprints added to Firebase.
5. Updated `google-services.json` added to the Android project if required by the chosen native setup.
6. iOS Firebase configuration added if required by the chosen native setup.
7. iOS URL scheme / reversed client ID configured if required by Firebase/Google native sign-in.
8. Sign-out verified to clear both Firebase JS Auth and the native plugin session.
9. Real-device auth QA on iPhone and Android, not simulator-only.

Native auth remains blocked for release until those items pass.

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
