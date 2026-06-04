# Google auth redirect domain setup

**Status:** required for Safari/staging validation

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
7. Repeat on production before launch.

## Do not change

Do not change Firestore rules or Storage CORS for this issue. They do not control Firebase Auth redirect state.
