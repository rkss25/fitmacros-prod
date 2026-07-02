# Native Phase 4 — Firebase/backend/native compatibility hardening

Updated: 2026-07-02

## Status

Phase 4 Firebase/backend/native compatibility hardening is implemented.

This phase keeps the native app on the current Firebase JS Auth source-of-truth architecture while making backend HTTP Function origin handling safe for Capacitor native WebViews. The important native request origin is `capacitor://localhost`; Android/WebView localhost flows can also appear as `http://localhost` without a port.

## What changed

- Protected Firebase HTTP Function guards now use the native-aware submission origin normalizer instead of the billing origin normalizer.
- Admin HTTP guards now use the same native-aware submission origin normalizer while still requiring admin authentication and claims.
- Public/protected submission rate-limit keys now preserve native origins instead of collapsing non-HTTP schemes to `same-origin`.
- Observability origin handling now uses the native-aware submission origin helpers and can inherit public/native origin allowlists and patterns.
- `syncMyAutoLogNow` no longer uses the Paddle billing origin policy. It now uses the protected public-submission origin guard plus Firebase ID-token authentication.
- `functions/.env` now includes `capacitor://localhost` and `http://localhost` for native-compatible public/protected backend calls.

## Explicit boundaries

Paddle billing remains web-only for Phase 5. `PADDLE_ALLOWED_ORIGINS` intentionally does not include `capacitor://localhost`, and billing origin normalization still rejects non-HTTP/HTTPS schemes.

No Firestore rules, Storage rules, indexes, auth provider behavior, billing checkout flow, ads, analytics, simulator math, food logging logic, or profile data logic changed.

## Native-compatible backend families

The following HTTP Function families now share native-compatible origin handling when their deployed environment contains the updated allowlist:

- account deletion/status
- meal image upload/read/delete
- scanner/barcode/food-photo requests
- usage quota checks/reservations
- admin HTTP APIs, when the signed-in user has the required admin claim
- public/contact/feedback submissions, subject to their existing submission/security guards
- welcome email send
- user-triggered auto-log sync
- observability ingest, when remote ingest is configured

## Deferred to later phases

- Paddle/native in-app purchase strategy remains Phase 5.
- Facebook native auth remains testing-only and not release-ready.
- Email magic-link native return-to-app handling remains testing-only and not release-ready.
- Real-device Firebase/backend QA is still required before native release.
- The Blueberries image fallback issue remains separate from backend compatibility.

## Validation guardrail

New command:

```bash
npm run native:phase4:validate
```

This chains Phase 3 validation and then checks the Phase 4 backend/native compatibility contract, including native origin normalization, protected request guards, `syncMyAutoLogNow` ownership, observability fallback, environment allowlists, docs, and tests.

## Deployment requirement

Firebase Functions deploy is required for the backend changes and `.env` allowlist updates to reach the deployed Firebase project.

No Firestore rules deploy, Storage rules deploy, or Firestore indexes deploy is required for this phase.

Frontend/Vercel deployment is only needed if you want the updated docs/scripts in the web repo state; the runtime frontend bundle was not intentionally changed.

Native iOS/Android rebuild is not required for the backend fix itself, but local native sync is still useful to keep the local repo aligned with the accepted source-of-truth ZIP.
