# FitMacros observability operations runbook

## Purpose

FitMacros client telemetry can now be forwarded to a managed backend sink through the
`ingestObservabilityRecord` Firebase Function. This keeps launch-critical failures visible
outside the browser without changing the user experience.

The function writes structured records into Firebase Functions / Google Cloud Logging.

## Launch-critical events to watch

- auth failures
- profile / target / template write failures
- daily log write failures
- checkout failures
- webhook failures
- startup diagnostics warnings and failures
- contact / feedback delivery failures, bot-protection failures, and validation rejections
- delete-account request, restore, and status lifecycle failures

## Required configuration

### Client runtime

Set the client ingest URL in your deployed runtime env:

```env
VITE_OBSERVABILITY_INGEST_URL=https://us-central1-your-project-id.cloudfunctions.net/ingestObservabilityRecord
```

### Functions runtime

Restrict browser origins for ingest traffic:

```env
OBSERVABILITY_ALLOWED_ORIGINS=https://your-production-origin.com,http://localhost:5173
```

If `OBSERVABILITY_ALLOWED_ORIGINS` is not set, the function falls back to `STRIPE_ALLOWED_ORIGINS`.

## Deployment

Deploy Functions after adding or updating the env configuration:

```bash
cd functions
firebase deploy --only functions
```

## Validation steps

1. Load the app with `VITE_OBSERVABILITY_INGEST_URL` configured.
2. Sign in and navigate across key screens.
3. Trigger a known client event such as page view or premium gate open.
4. Trigger a controlled failure in a safe environment.
5. Confirm `client_observability_record` appears in Functions / Cloud Logging.

## Logging query hints

Search for:

- `client_observability_record`
- `stripe_checkout_session_create_failed`
- `stripe_webhook_processing_failed`
- `stripe_webhook_signature_failed`
- `contact_submission_failed`
- `feedback_submission_failed`
- `contact_submission_validation_failed`
- `feedback_submission_validation_failed`
- `account_deletion_request_failed`
- `account_deletion_restore_failed`
- `account_deletion_status_failed`

## Incident response minimum

### Billing failures
- confirm checkout endpoint logs
- confirm webhook delivery status in Stripe
- confirm entitlement + subscription state docs in Firestore

### Recurring / auto-log failures
- check client `error` records with `area: dailyLogStore`
- inspect recent user document `autoLog` state and auto-log slot writes

### Auth failures
- check `login_failed` analytics records and app error records
- verify Firebase Auth authorized domains and redirect flow

### Public support failures
- check `contact_submission_*` and `feedback_submission_*` log families in Cloud Logging
- confirm whether the failure was config (`*_not_ready`), validation (`*_validation_failed`), bot protection (`*_bot_protection_failed`), or delivery (`*_failed`)
- verify `PUBLIC_ALLOWED_ORIGINS` / `PUBLIC_ALLOWED_ORIGIN_PATTERNS`, Resend config, and Turnstile config before treating the issue as a UI bug

### Delete-account lifecycle failures
- check `account_deletion_*` log families in Cloud Logging
- confirm whether the request was blocked by an active subscription, a closed restore window, auth failure, or a backend delete/read error
- use the logged `uid`, `mode`, `status`, and `origin` fields to narrow the affected lifecycle path quickly

## Privacy / safety guardrails

The ingest function sanitizes incoming records and redacts sensitive fields such as:
- authorization headers
- tokens
- secrets
- webhook secret style keys

This runbook is intended for launch hardening and early operations, not as a full observability platform redesign.

- Delete UX now uses localized action feedback instead of the global blocking loader. Backend delete timing remains the source of truth for performance investigation.
