# Native Phase 4 — Firebase/backend/native compatibility hardening

Updated: 2026-07-02

## Status

Phase 4 Firebase/backend/native compatibility hardening is implemented.

This phase keeps the native app on the current Firebase JS Auth source-of-truth architecture while making backend HTTP Function origin handling safe for Capacitor native WebViews. The native request origin is platform-specific under the current Capacitor v8 shell: iOS uses `capacitor://localhost`, while Android uses `https://localhost`. The legacy/compatible no-port `http://localhost` allowance is retained for local/native flows, but Android production validation must not depend on it.

## What changed

- Protected Firebase HTTP Function guards now use the native-aware submission origin normalizer instead of the billing origin normalizer.
- Admin HTTP guards now use the same native-aware submission origin normalizer while still requiring admin authentication and claims.
- Public/protected submission rate-limit keys now preserve native origins instead of collapsing non-HTTP schemes to `same-origin`.
- Observability origin handling now uses the native-aware submission origin helpers and can inherit public/native origin allowlists and patterns.
- `syncMyAutoLogNow` no longer uses the Paddle billing origin policy. It now uses the protected public-submission origin guard plus Firebase ID-token authentication.
- `functions/.env` now includes `capacitor://localhost`, `https://localhost`, and compatible no-port `http://localhost` for native-capable public/protected backend calls.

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


## 2026-08-30 Android HTTPS localhost correction

Android emulator testing exposed an origin mismatch that the original Phase 4 guardrail did not catch. The checked-in Capacitor config does not override Android's secure local scheme, so protected HTTP Function calls originate from `https://localhost`, not only from `http://localhost`.

Corrections:

- `PUBLIC_SUBMISSION_ALLOWED_ORIGINS` includes `https://localhost`.
- `OBSERVABILITY_ALLOWED_ORIGINS` includes `https://localhost`.
- `PADDLE_ALLOWED_ORIGINS` remains production-web-only and does not gain any native localhost origin.
- submission and observability helper tests explicitly cover Android `https://localhost`.
- `native:phase4:validate` and `domain:validate` require the Android origin.
- `scripts/verify-firebase-backend.sh` now checks the deployed backend against `https://fitmacros.app`, `capacitor://localhost`, and `https://localhost` by default. `FITMACROS_VERIFY_ORIGIN` can still narrow a manual verification to one origin.

Because `functions/.env` is part of the Firebase Functions runtime configuration, a Firebase backend deployment is required before Android native retesting. Firestore rules, indexes, and Storage rules are unchanged by this correction.
