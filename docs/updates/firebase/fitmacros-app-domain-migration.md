# fitmacros.app production domain migration

Updated: 2026-07-02

## Status

fitmacros.app production domain migration cleanup is implemented in the repo.

Primary domain: https://fitmacros.app
Canonical redirect companion: https://www.fitmacros.app -> https://fitmacros.app
Retired active domain: staging.fitmacros.app removed from active configuration

## Confirmed external dashboard work

The following dashboard changes were completed during the migration session:

- Vercel project `fitmacros-prod` has `fitmacros.app` assigned to Production with valid configuration.
- Vercel has `www.fitmacros.app` assigned as a 308 redirect to `fitmacros.app`.
- GoDaddy apex DNS for `fitmacros.app` points to Vercel's requested A record.
- Vercel production env `VITE_APP_ENV` was changed from `staging` to `production`, followed by a production redeploy.
- Firebase Authentication authorized domains include `fitmacros.app` and `www.fitmacros.app`; `staging.fitmacros.app` was removed.
- Google Analytics web stream URL is `https://fitmacros.app`.
- Google tag domain configuration includes `fitmacros.app` and `www.fitmacros.app`; staging is not included.
- Cloudflare Turnstile widget hostnames include `fitmacros.app`, `www.fitmacros.app`, and `localhost`; staging and stale StackBlitz/WebContainer hostnames were removed.
- Paddle sandbox default payment link is `https://fitmacros.app/premium`.
- Paddle sandbox prices were aligned to $4.99 monthly and $39.99 annual.

## Repository changes in this cleanup

### Functions environment

`functions/.env` now uses the production domain first and removes the retired staging domain:

```text
PADDLE_ALLOWED_ORIGINS=https://fitmacros.app,https://www.fitmacros.app
PUBLIC_SUBMISSION_ALLOWED_ORIGINS=https://fitmacros.app,https://www.fitmacros.app,capacitor://localhost,https://localhost,http://localhost
PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS=http://localhost:*,http://127.0.0.1:*
OBSERVABILITY_ALLOWED_ORIGINS=https://fitmacros.app,https://www.fitmacros.app,capacitor://localhost,https://localhost,http://localhost
OBSERVABILITY_ALLOWED_ORIGIN_PATTERNS=http://localhost:*,http://127.0.0.1:*
FITMACROS_APP_URL=https://fitmacros.app
TURNSTILE_ALLOWED_HOSTNAMES=fitmacros.app,www.fitmacros.app,localhost,127.0.0.1
TURNSTILE_ALLOWED_HOSTNAME_SUFFIXES=
```

Paddle remains web-only. Native Capacitor origins are not allowed in `PADDLE_ALLOWED_ORIGINS`.

Native-safe public/protected/observability origins include iOS `capacitor://localhost`, Android `https://localhost`, and compatible no-port `http://localhost`, preserving the corrected Phase 4 backend/native compatibility contract.

### Frontend/runtime cleanup

The shared QA helper gates no longer activate based on `staging.fitmacros.app`:

- `src/components/ui/GlobalFeedbackLayer.jsx`
- `src/lib/ads/adsQaRuntime.js`
- `src/lib/observability/analytics.js`

Local development QA access remains available through localhost and development builds.

### Tests and validators

Tests were updated to use `fitmacros.app` and `www.fitmacros.app` instead of the retired staging domain.

A focused validator was added:

```bash
npm run domain:validate
```

The validator checks active source/config files for retired staging-domain references and confirms Functions, SEO, Turnstile, Paddle, QA helper, and documentation alignment.

## External configuration that remains intentionally test-mode

Payments remain test-only at this stage:

- Paddle is still sandbox/test mode.
- RevenueCat is still Test Store only.
- Live Paddle and real App Store / Google Play purchases are not active.

This is intentional while native billing Phase 5B remains paused.

## Deploy requirements

Because `functions/.env` changed, Firebase Functions must be redeployed for backend origin and email URL configuration to match `fitmacros.app`.

No Firestore rules, Storage rules, or Firestore indexes changed.

Frontend source changed, so Vercel should redeploy after this repo update is published.

Capacitor native platform assets should be refreshed with `npm run cap:sync` before any native-device testing after this frontend/source change.

## Manual smoke checklist

After deploys:

1. Open `https://fitmacros.app` in a fresh browser session.
2. Confirm `https://www.fitmacros.app` redirects to `https://fitmacros.app`.
3. Sign in with Google.
4. Submit a contact form using Turnstile.
5. Submit authenticated feedback.
6. Request an email magic link and confirm the email CTA returns to `https://fitmacros.app/login`.
7. Open Premium and confirm Paddle sandbox checkout starts from `https://fitmacros.app/premium` on web/PWA.
8. Confirm native Capacitor still does not open Paddle checkout, per Phase 5A.
9. Confirm GA receives traffic under the existing fitmacros web stream.

Manual PWA/iOS/Android testing deferred until local/native device testing is available.
