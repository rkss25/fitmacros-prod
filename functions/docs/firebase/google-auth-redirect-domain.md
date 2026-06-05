# Google auth redirect domain setup

**Status:** required for Safari, installed PWA, staging, and production validation

## Current issue

Safari and some privacy-focused browsers can lose Firebase redirect sign-in state when the app is served from `fitmacros.app` or `staging.fitmacros.app`, but the Firebase auth helper runs on the default `firebaseapp.com` helper domain.

When that happens, the app can return from Google sign-in without a resolved Firebase user and show:

```text
Google sign-in did not complete in this browser.
```

This is an auth-domain/redirect-domain setup issue, not a Profile, Firestore, Storage, or UI issue.

## What is in the repo

The app now resolves `authDomain` as follows:

- normal desktop/mobile browser popup sign-in keeps `VITE_FIREBASE_AUTH_DOMAIN`, usually the Firebase helper domain (`fitmacros-219b1.firebaseapp.com`)
- deployed fitmacros domains use the current browser hostname only when the browser is likely to need same-site redirect auth helpers, such as Safari privacy modes or installed standalone PWA windows:
  - `fitmacros.app`
  - `staging.fitmacros.app`
  - any other `*.fitmacros.app` host
- preview/local hosts keep `VITE_FIREBASE_AUTH_DOMAIN`, because temporary preview domains are not guaranteed to be authorized OAuth redirect domains

This split keeps Chrome/Edge/Firefox popup auth away from the app service worker and Vercel auth-helper rewrite while preserving the same-site redirect path needed by Safari/PWA scenarios.

The Vercel config already proxies Firebase auth helper routes for the same-site redirect path:

```text
/__/auth/* -> https://fitmacros-219b1.firebaseapp.com/__/auth/*
```

This lets deployed fitmacros domains host the Firebase redirect helper under the same site as the app.


## PWA auth helper route guardrail

Installed standalone PWA windows use redirect auth because popup flows are more fragile there. That means the same-site helper route must stay healthy:

```text
https://<app-domain>/__/auth/iframe
https://<app-domain>/__/auth/handler
```

The repo keeps these helper paths outside the service-worker cache and outside the broad app-shell CSP. The `/__/auth/*` header rule has its own Firebase-helper CSP because the helper pages can need Google/Firebase scripts, frames, and API connections that the normal app shell intentionally does not allow.

Do not let the catch-all app CSP match `/__/auth/*`. If both CSP policies apply to the same helper response, browsers can enforce the stricter combined result and the Google auth helper may render as a blank page in the installed PWA.

## External Firebase / Google Cloud setup required

Before validating Safari sign-in on staging or production, confirm these external settings are present.

### Firebase Authentication authorized domains

Add the deployed app domains in Firebase Console:

- `staging.fitmacros.app`
- `fitmacros.app`

### Google OAuth redirect URIs

In Google Cloud Console, add redirect URIs for the OAuth client used by Firebase Google sign-in:

```text
https://staging.fitmacros.app/__/auth/handler
https://fitmacros.app/__/auth/handler
```

Keep the existing Firebase default redirect URI as well:

```text
https://fitmacros-219b1.firebaseapp.com/__/auth/handler
```

## Retest steps

1. Deploy the updated repo to staging.
2. Confirm the staging environment still has `VITE_FIREBASE_AUTH_DOMAIN=fitmacros-219b1.firebaseapp.com`.
3. Open `https://staging.fitmacros.app` in Safari, not an in-app browser.
4. Tap **Continue with Google**.
5. Complete Google sign-in.
6. Confirm Safari returns to staging and the user is authenticated.
7. Install the PWA from the deployed domain.
8. Open the installed PWA and repeat Google sign-in.
9. Confirm the auth helper does not blank-screen and the user returns authenticated.
10. Repeat on production before launch.

## Do not change

Do not change Firestore rules or Storage CORS for this issue. They do not control Firebase Auth redirect state.
