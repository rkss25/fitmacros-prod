# Facebook Sign-In Setup Guide

**Date:** 2026-06-16  
**Scope:** Firebase Authentication + Meta Facebook Login setup for fitmacros web sign-in  
**Status:** Repo-side Facebook popup sign-in code is implemented. External Firebase/Meta setup must still be completed before production verification.

## What the repo now supports

The repo-side implementation supports Facebook sign-in through Firebase Web Auth popup flow.

Implemented app behavior:

- `Continue with Facebook` now calls the real auth action.
- The Facebook button shows its own loading state.
- Other sign-in actions are disabled while Facebook sign-in is running.
- Firebase popup errors are surfaced with user-facing messages.
- Signup/login analytics use `provider: 'facebook'` for the Facebook flow.
- Google sign-in remains unchanged.

Not implemented in this phase:

- email magic-link sign-in
- account linking UI for users who already signed up with another provider
- Facebook redirect fallback flow
- Meta/Firebase console configuration inside code

## Firebase Console setup checklist

1. Open the Firebase project for fitmacros.
2. Go to **Authentication**.
3. Open **Sign-in method**.
4. Enable **Facebook**.
5. Paste the Facebook App ID from Meta.
6. Paste the Facebook App Secret from Meta.
7. Copy the OAuth redirect URI shown by Firebase for the Facebook provider.
8. Confirm your deployed domains are present under Firebase Authentication authorized domains.

Expected authorized domains should include the production domain and any staging/preview domains you actually use for auth testing.

## Meta App setup checklist

1. Open Meta for Developers.
2. Create or open the app used for fitmacros login.
3. Add or configure **Facebook Login** for web.
4. Add the Firebase OAuth redirect URI into Facebook Login's valid OAuth redirect URI configuration.
5. Confirm the app's domain settings include the production domain used by fitmacros.
6. Confirm the app has access to the email permission if you expect email addresses from Facebook profiles.
7. Keep the app in development mode while testing with approved test users.
8. Move the app live only after successful staging/production verification.

## Deployment verification checklist

After Firebase and Meta are configured:

1. Deploy this repo.
2. Open `/login` in a normal browser tab.
3. Click **Continue with Facebook**.
4. Confirm the Facebook popup opens.
5. Complete sign-in with a Facebook test user.
6. Confirm the user enters the expected fitmacros flow:
   - new user: onboarding/startup bootstrap
   - existing user: authenticated app shell
7. Confirm Firebase Authentication shows the user with a Facebook provider.
8. Confirm no console error appears for provider config, popup, or redirect URI mismatch.
9. Test these failure paths:
   - popup blocked
   - popup closed by user
   - Facebook provider disabled in Firebase
   - account already exists with a different credential

## Known limitations

Facebook sign-in is repo-side ready, but not verified as production-complete until Firebase and Meta are configured outside the codebase.

This phase intentionally uses popup sign-in only. Redirect fallback can be added later if production testing shows popup limitations in a target browser environment.
