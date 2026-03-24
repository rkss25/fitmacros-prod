# Mobile Web Launch Checklist

This checklist is the Phase 7 guardrail for FitMacros web-first launch. It is intentionally focused on real-phone browser safety and non-regression execution.

## Devices
- iPhone Safari
- Android Chrome

## Critical smoke flows
1. Login and redirect recovery
2. Dashboard initial load
3. Quick Log keyboard interaction
4. Template save / edit / delete prompt
5. Auto-log persistence after refresh
6. Premium upgrade and Stripe return
7. Logout and relogin

## What to verify on phone browsers
- no horizontal overflow
- no clipped cards or CTA buttons
- sticky top/bottom chrome does not hide key actions
- keyboard does not cover focused inputs
- scroll remains stable after focusing inputs
- Stripe checkout return lands safely back in-app
- post-checkout state shows either Premium confirmation or a safe syncing message

## Release rule
Only fix proven issues. Prefer shared layout, shared spacing, and shared viewport safeguards before touching individual screens. Limit screen-specific changes to Dashboard and Insights only when testing proves they are necessary.

## Google auth launch guardrail
- Standard deployed browsers should stay popup-first and only fall back to redirect when the browser environment is popup-fragile.
- Embedded webviews, standalone/PWA launches, and iOS Safari can remain redirect-first.
- Local preview hosts should remain popup-first to avoid breaking rapid development loops.
- Confirm every deployed domain is added to Firebase Authentication > Settings > Authorized domains before launch.

## Google auth redirect hardening

- FitMacros is hosted outside Firebase Hosting, so redirect flows must follow Firebase Option 3: keep `/__/auth/*` reverse-proxied to `https://fitmacros-219b1.firebaseapp.com/__/auth/*` at the edge and use the real app domain as the deployed `authDomain`.
- On `staging.fitmacros.app` and `fitmacros.app`, the runtime config now upgrades a Firebase helper-domain env value to the same-site host automatically so Chrome mobile does not lose helper state on the intermediate `firebaseapp.com` domain.
- Keep Google OAuth redirect URIs aligned with the real app domain handler, such as `https://staging.fitmacros.app/__/auth/handler` and later `https://fitmacros.app/__/auth/handler`.
- After any Vercel environment-variable or redirect-domain change, force a fresh redeploy before retesting mobile sign-in.
- The client auth bootstrap must use explicit browser persistence plus the popup/redirect resolver so redirect-based sign-in can restore the session on mobile browsers.
- Redirect completion must wait for Firebase auth-state hydration before route guards decide whether the user is logged in.

