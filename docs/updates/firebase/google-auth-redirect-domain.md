# Google auth popup and redirect-domain setup

**Status:** popup-first web/PWA flow restored; native/WebView auth remains a separate release blocker

## Current issue this prevents

The app can show this message when a same-tab Firebase redirect flow returns to `/login` without a resolved Firebase user:

```text
Google sign-in did not complete in this browser.
```

That message is confusing when the expected behavior is a Google account pop-up/new window. It usually means the app entered redirect flow and came back without usable Firebase redirect state.

## Current repo behavior

Google sign-in is popup-first for normal browser and installed PWA sessions.

- Standard desktop/mobile browser sessions use Firebase popup sign-in.
- Installed PWA sessions also use Firebase popup sign-in instead of same-tab redirect.
- The Firebase web Auth client restores `popupRedirectResolver: browserPopupRedirectResolver` for non-native web/PWA initialization, matching the last known working browser/PWA behavior.
- Capacitor native sessions keep a separate Auth initialization branch without the browser popup/redirect resolver and use the native Google bridge instead of web popup sign-in.
- Popup failures are not silently retried as same-tab redirect, because that can recreate the confusing missing-user return.
- Embedded/in-app WebViews are blocked before sign-in and show guidance to open fitmacros in the real device browser.
- Legacy redirect-result cleanup remains in the auth bootstrap so old pending redirect state can be cleared safely.

## Firebase auth domain behavior

The app keeps `VITE_FIREBASE_AUTH_DOMAIN` as the configured Firebase helper domain for browser and installed PWA sessions, usually:

```text
fitmacros-219b1.firebaseapp.com
```

This avoids routing standard popup helper traffic through the app service worker or Vercel `/__/auth/*` rewrite.

## External Firebase / Google setup still required

Before validating staging or production Google sign-in, confirm these external settings are present.

### Firebase Authentication authorized domains

Add the deployed app domains in Firebase Console:

- `staging.fitmacros.app`
- `fitmacros.app`

Keep the Firebase default domain authorized as well:

- `fitmacros-219b1.firebaseapp.com`

### Google OAuth redirect URIs

In Google Cloud Console, keep the Firebase default redirect URI for Firebase Google sign-in:

```text
https://fitmacros-219b1.firebaseapp.com/__/auth/handler
```

If same-site redirect auth is intentionally reintroduced later, the app-domain handler URIs must also be configured before testing that flow:

```text
https://staging.fitmacros.app/__/auth/handler
https://fitmacros.app/__/auth/handler
```

## Retest steps

1. Deploy the updated repo to staging.
2. Confirm staging still has `VITE_FIREBASE_AUTH_DOMAIN=fitmacros-219b1.firebaseapp.com`.
3. Open `https://staging.fitmacros.app/login` in Chrome or Safari.
4. Tap **Continue with Google**.
5. Confirm Google opens as a pop-up/new window instead of taking over the current tab.
6. Complete Google sign-in.
7. Confirm the app returns authenticated.
8. Install the PWA from the deployed domain.
9. Open the installed PWA and repeat Google sign-in.
10. If the popup is blocked, allow pop-ups for fitmacros and retry.

## What not to change for this issue

Do not change Firestore rules, Storage rules, Functions, profile logic, food logging, scanner/camera behavior, billing, ads, analytics, or Capacitor native setup for this issue. They do not control Firebase Google popup creation.

## Native/Capacitor note

Do not treat this web/PWA popup behavior as the native iOS/Android auth strategy. Native Capacitor shells need a separate approved auth plan because embedded WebView OAuth behavior cannot be assumed to match browser/PWA behavior.
