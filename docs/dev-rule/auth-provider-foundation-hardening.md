# Auth Provider Foundation Hardening

**Date:** 2026-06-16  
**Scope:** Sign In auth foundation only  
**Branding:** `fitmacros`

## Verified current state

The current Sign In implementation has one fully implemented provider: Google.

Verified code paths:

- `src/lib/firebase/auth.js` configures and runs Google popup/redirect sign-in.
- `src/stores/authStore.js` exposes `loginWithGoogle`, `logout`, and auth bootstrap state.
- `src/app/App.jsx` wires the login action into the public router.
- `src/app/PublicRouter.jsx` passes only the Google login handler into `LoginScreen`.
- `src/features/auth/LoginScreen.jsx` renders Facebook and email/magic-link UI, but those flows are not wired to real auth actions yet.

## Issue found before provider expansion

The auth foundation was Google-specific in a few places:

- signup analytics used a hardcoded `provider: 'google'`
- auth state had no neutral place to remember which provider initiated the current handoff
- redirect finalization called the same function twice in `initAuth`

Those are small issues while Google is the only provider, but they become risky before Facebook and magic-link sign-in are added.

## Phase 4A changes

This hardening pass prepares the auth layer for future providers without implementing those providers yet.

Completed cleanup:

- added shared auth provider ids for `google`, `facebook`, `email_link`, and `unknown`
- added Firebase provider id normalization so future providers can map from Firebase ids into fitmacros provider ids
- added auth store state for the provider currently in progress and the last known provider
- replaced hardcoded Google signup analytics with provider-aware resolution
- removed the duplicate redirect finalization call from auth bootstrap
- added provider selectors/hooks for future UI wiring
- added tests for provider normalization and store provider resolution

## What did not change

- no Facebook sign-in implementation was added
- no magic-link sign-in implementation was added
- no LoginScreen provider behavior changed
- no provider button order, layout, copy, or visual styling changed
- no Firebase Console, Meta App, or authorized-domain configuration was assumed to be complete
- no onboarding, billing, simulator, ads, analytics setup, food logging, or authenticated screen behavior was changed

## Next phase recommendation

Phase 4B should implement Facebook sign-in repo-side support only after external setup requirements are documented clearly.

Phase 4C should implement email magic-link sign-in repo-side support with sent/resend/completion/error states and a separate configuration guide.

Both provider phases need a step-by-step setup guide for Firebase Console, Meta App setup, authorized domains, and deployment verification before being treated as production-complete.

## Phase 4B Facebook sign-in implementation

Facebook sign-in is now implemented repo-side through Firebase Web Auth popup sign-in.

Completed changes:

- added `FacebookAuthProvider` support in the Firebase auth helper
- requested Facebook email scope through the provider helper
- added `loginWithFacebook` to the auth store
- added Facebook-specific loading, provider tracking, success tracking, and error messages
- wired the Sign In page's `Continue with Facebook` button through App and PublicRouter to the auth store action
- disabled other sign-in actions while Facebook sign-in is running
- added focused tests for Firebase helper usage, auth store state, LoginScreen button behavior, and App auth transitions
- added a Firebase/Meta setup checklist in `docs/firebase/facebook-auth-setup.md`

What did not change:

- no magic-link implementation was added
- no Google sign-in behavior was intentionally changed
- no account-linking UI was added
- no redirect fallback was added for Facebook in this phase
- no Firebase Console or Meta App setup is assumed to be complete

## AUTH-03 — Email magic-link repo-side implementation

Phase 4C added repo-side support for Firebase email magic-link sign-in.

Implemented scope:

- Firebase email-link send and completion helpers.
- Pending email storage for same-browser return completion.
- Missing-email fallback when the return link is valid but the pending email is unavailable.
- Auth store provider tracking with `email_link`.
- Sign In sent, resend, completion, and needs-email states.
- App/PublicRouter wiring for the existing Sign In email field.
- Focused tests for Firebase helpers, auth store behavior, and Sign In UI states.
- Firebase setup guide in `docs/firebase/email-link-auth-setup.md`.

Intentionally not changed:

- Landing UI.
- Google sign-in behavior.
- Facebook sign-in behavior.
- Authenticated app screens.
- Firebase Console settings, because those must be configured outside the repo.

## AUTH-04 — Email magic-link resend cooldown

Phase 4C.1 added a two-minute resend cooldown to the email magic-link UI.

Implemented scope:

- `Resend email` is disabled for two minutes after a sent email-link state.
- The button displays a countdown such as `Resend email in 2:00`.
- The status message tells the user the email may take up to two minutes to arrive.
- Editing the email address resets the cooldown and returns the email action to the normal continue flow.
- Focused LoginScreen tests cover the cooldown, expiry, and email-edit reset behavior.

Intentionally not changed:

- Firebase email-link send/completion logic.
- Google sign-in behavior.
- Facebook sign-in behavior.
- Landing UI.


## AUTH-05 — Email magic-link linkDomain configuration

The email magic-link flow keeps `VITE_FIREBASE_EMAIL_LINK_DOMAIN` optional and passes it to Firebase Auth as `ActionCodeSettings.linkDomain` only when it is a custom Firebase Hosting link domain.

Default Firebase domains such as `.firebaseapp.com` and `.web.app` are intentionally omitted from `linkDomain` because Firebase rejects them when manually provided. The implementation does not use the deprecated `dynamicLinkDomain` setting and does not add Apple/Android native app handling in this web-only pass.

## AUTH-07 — Resend-backed magic-link email template delivery

Phase 5A replaced Firebase's hidden/default passwordless email sender with the existing fitmacros transactional email template system and Resend delivery path.

Implemented scope:

- Added a branded magic-link subject, HTML body, and plain-text fallback using the existing `emailTemplateHelpers` shell.
- Added a Cloud Function endpoint, `requestEmailSignInLink`, that validates the request, checks allowed origins, rate-limits requests, generates the Firebase email sign-in link with Admin Auth, and sends the branded email through Resend.
- Updated the frontend email-link send helper so the Sign In page requests the Cloud Function instead of using Firebase's client-side `sendSignInLinkToEmail` sender.
- Kept the existing frontend completion flow with `isSignInWithEmailLink`, `signInWithEmailLink`, pending email storage, missing-email fallback, and the two-minute resend cooldown.
- Kept the generated sign-in link out of client responses and logs.
- Added function and frontend tests covering the template output and the Resend-backed send request.

Intentionally not changed:

- No new email design system was created; the existing fitmacros email shell was reused.
- No Landing, public page, Facebook, Google, onboarding, billing, simulator/engine, ads, analytics, or authenticated app behavior was changed.
- No custom Firebase Hosting `linkDomain` was reintroduced.

## AUTH-08 — Email-aware magic-link rate-limit handling

Phase 5B kept the two-minute backend protection for magic-link abuse prevention, but scoped the durable rate-limit key to the requested email address as well as the request IP/origin.

Implemented scope:

- The backend rate limit now uses a hashed normalized email value in the rate-limit key, so a repeated request for the same email inside the window is blocked while a different email can request its own link.
- The backend 429 response now includes structured retry timing metadata.
- The frontend preserves the user-facing two-minute wait behavior for the same email, shows the remaining time, and avoids the misleading generic email-login failure message.
- Changing the email address clears the visible same-email retry state in the Sign In UI and allows the user to request a link for the different email.

Intentionally not changed:

- The two-minute backend protection window remains in place.
- No Firebase Auth completion behavior changed.
- No Google, Facebook, onboarding, billing, Landing, public page, simulator/engine, ads, analytics, or authenticated screen behavior was changed.

## GOOGLE-AUTH-POPUP-RESTORE-01 — Desktop deployed hosts use popup again

A June 8 backup repo was used only as a reference for the previously approved Google auth interaction mode. The current repository remains the source of truth.

Verified regression:

- The current auth flow had added a deployed-host shortcut that forced `fitmacros.app` and every `*.fitmacros.app` host into redirect mode.
- That changed standard desktop Chrome behavior on `staging.fitmacros.app` from popup sign-in to same-tab redirect sign-in.
- The redirect path can return to `/login` without a user when the redirect helper/state is not fully resolved, surfacing the `Google sign-in did not complete in this browser` warning.

Implemented guardrail:

- Standard desktop Chrome/Edge-style browsers on staging/production use popup sign-in.
- Local development/preview hosts still use popup sign-in.
- Popup-fragile browsers still use redirect sign-in: iOS Safari, desktop Safari, installed standalone PWA windows, and embedded/in-app webviews.
- Popup failures that Firebase marks as redirect-safe still fall back to redirect.

Intentionally not changed:

- Email magic-link auth.
- Facebook auth.
- Auth provider UI layout.
- Firebase Console authorized domains.
- Firebase Functions, Firestore rules, Storage rules, or indexes.
- Meal-image/template/photo persistence code.


## GOOGLE-AUTH-POPUP-RESTORE-02 — web/PWA popup-first cleanup

Verified regression:

- The current user-visible issue showed the redirect-missing-user warning again: `Google sign-in did not complete in this browser`.
- The repo still treated Safari and installed standalone PWA windows as redirect-first Google auth contexts.
- That conflicted with the expected product behavior that **Continue with Google** opens a Google pop-up/new window in browser/PWA sessions.
- The auth docs also mixed PWA screen-finalization, Capacitor planning, and redirect-domain guidance, which made it unclear whether Capacitor or Firebase deployment was required for this issue.

Implemented cleanup:

- Restored popup-first Google sign-in for standard browser and installed PWA sessions.
- Stopped silently retrying popup failures with same-tab redirect.
- Kept embedded/in-app WebViews blocked with browser guidance instead of trying unsupported Google sign-in inside the WebView.
- Kept legacy redirect result cleanup so older pending redirect state can still be cleared safely.
- Kept the configured Firebase auth helper domain for browser/PWA popup sign-in instead of switching installed PWA sessions to app-hosted `/__/auth` helper routes.
- Added clearer Google popup-blocked, storage, unsupported-browser, network, and unauthorized-domain error copy.

Intentionally not changed:

- No Capacitor dependencies, `ios/`, or `android/` folders were added.
- No native Google/Firebase auth bridge was implemented.
- No Facebook or email-link behavior was changed.
- No Firebase Functions, Firestore rules, Storage rules, indexes, scanner/camera behavior, billing, ads, analytics, onboarding, simulator, food logging, or profile logic was changed.

Current rule:

- Web and installed PWA Google sign-in should be popup-first.
- Native Capacitor Google sign-in remains a separate release blocker and must not be treated as solved by this web/PWA popup cleanup.
