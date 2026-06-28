# fitmacros auth provider status

Updated: 2026-06-28

## Current status

The web/PWA auth layer is currently popup-first for Google sign-in in normal browser and installed PWA sessions.

The current implementation includes a Capacitor baseline shell, but it intentionally does not implement native auth. Native iOS/Android auth remains a separate release blocker before TestFlight or Google Play internal testing.

## Current implemented providers

- Google sign-in is wired through Firebase Web Auth.
- Facebook sign-in has repo-side support and still requires external Firebase/Meta configuration before production validation.
- Email magic-link sign-in has repo-side support through the app's branded email/link flow and still requires external configuration and deployment validation.

## Current Google behavior

- normal browsers use Firebase popup sign-in
- installed PWA sessions also use popup sign-in
- popup failures do not silently fall back to same-tab redirect
- embedded/in-app WebViews are blocked with browser guidance
- legacy redirect cleanup remains in auth bootstrap to clear old pending redirect state safely

See `../firebase/google-auth-redirect-domain.md` for Firebase/Google domain setup and retest steps.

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
- Capacitor/native platform setup beyond the approved baseline shell

## Native auth blocker

Do not assume the web/PWA popup flow is production-ready inside a native Capacitor WebView. Before native release, choose and implement one approved native-safe strategy:

1. native Firebase/Google auth bridge
2. system-browser OAuth handoff with deep-link return
3. production-ready email magic-link fallback accepted by product

That native strategy must document Firebase Console changes, OAuth client IDs, iOS URL schemes, Android SHA fingerprints, deep links, sign-out behavior, and device QA.

## 2026-06-28 native guest startup fallback

The Capacitor iOS simulator reached the public login screen after `src/stores/authStore.js` resolved unauthenticated native startup through the native-only guest auth-ready timeout fallback.

This fallback is intentionally narrow:

- it applies only to native WebView protocols such as Capacitor/Ionic
- it only resolves guest startup when no user has been observed
- it does not implement native Google sign-in
- it does not change browser/PWA Google popup behavior

Native auth remains blocked for release until an approved native-safe strategy is implemented and tested.
