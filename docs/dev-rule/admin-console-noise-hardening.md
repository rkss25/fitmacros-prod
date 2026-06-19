# Admin console noise hardening

Date: 2026-06-19

## Purpose

Keep Admin browser console and backend logs clean so real production issues are visible.

## Verified issue

Admin overview functions were logging a Firebase secret warning when they reported Paddle billing health. The health check only needed configured Paddle price IDs, but it called the full Paddle config reader, which attempts to read `PADDLE_API_KEY`.

That produced backend log noise on Admin refreshes because Admin overview functions do not need and do not bind the Paddle API secret.

## Rule

- Admin read-only health endpoints must not access payment processor secrets unless the endpoint directly calls the payment processor API.
- Paddle API functions may read `PADDLE_API_KEY` and must bind the secret explicitly.
- Billing health shown in Admin should be based on non-secret configuration unless deeper diagnostics are intentionally added later.

## Implementation

`getPaddleBillingHealthState()` now reads only Paddle price ID environment values and no longer calls the full secret-aware `readPaddleConfig()` helper.

## Deployment

Deploy Admin overview functions after this change:

```bash
firebase deploy --only functions:adminGetOverview,functions:adminGetOverviewSummary --project fitmacros-219b1
```

No Firestore rules or indexes are required.

## Observability ingest CORS rule

Client observability transport must not create repeated browser console noise if remote delivery fails. Cross-origin observability ingest should use credentialless fetch from the client, and the backend ingest endpoint should return explicit credentials-compatible CORS headers for allowed origins because some browser telemetry transports may preflight with credentials mode `include`.

The ingest endpoint must only echo allowed origins, not arbitrary origins.

