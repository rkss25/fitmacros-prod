# fitmacros public landing hero asset hardening

**Date:** 2026-06-15  
**Scope:** Public landing hero image asset cleanup and staging 403 investigation  
**Source of truth:** `fitmacros_hero_reverted_requested_full_repo.zip` plus the approved in-session changes delivered from it.

## What changed

- The restored approved hero image set remained the source of truth.
- The active files under `public/brand/` were cleaned directly:
  - `fitmacros-landing-hero-desktop.webp`
  - `fitmacros-landing-hero-tablet.webp`
  - `fitmacros-landing-hero-mobile.webp`
- Cleanup goals were intentionally narrow:
  - reduce the residual blue/green floor glow beneath the hero phone;
  - keep the in-app phone screenshot bright and readable rather than globally dulled;
  - make the phone read a little sharper/darker at the frame only, closer to the Premium visual treatment.
- Stray repo-root test overlays were removed:
  - `test_desktop_overlay.webp`
  - `test_tablet_overlay.webp`
  - `test_mobile_overlay.webp`

## What did not change

- No authenticated screens.
- No onboarding logic.
- No Firebase client/server code.
- No billing logic.
- No simulator/brain logic.
- No public copy changes beyond what already existed in the repo.

## Staging 403 investigation

The reported mobile `403: Forbidden` behavior on `staging.fitmacros.app` does **not** match an application-render/runtime failure.

Why:

- The failure appears before the React app loads.
- The observed page is a hosting/platform denial page rather than a fitmacros UI state.
- The repo still contains the expected SPA rewrite in `vercel.json`:
  - all routes rewrite to `/index.html`.
- That means the strongest current signal is a deployment-platform issue rather than a route/component bug in the app bundle.

## Most likely non-repo checks in Vercel

Check these in the deployment platform/dashboard:

1. Deployment protection / preview protection settings.
2. Firewall or WAF rules that may be challenging/blocking mobile requests.
3. Custom-domain assignment for `staging.fitmacros.app`.
4. Whether the domain points to the intended deployment/environment.
5. Whether mobile is hitting an older protected preview deployment while desktop is hitting a different allowed session.
6. Deployment logs for denied requests at the time of the mobile 403.

## Validation completed in this pass

- `npm install --no-audit --no-fund` ✅
- `npm run lint` ✅
- `npm run build` ✅
- `npm run test` was attempted but timed out in the sandbox before completion.
- Focused re-run of `src/features/profile/components/ProfileOnboardingBaselineCard.test.jsx` still shows pre-existing failures unrelated to this hero-asset pass.
