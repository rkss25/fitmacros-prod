# Premium Entitlement Authority Implementation — 2026-06-19

## Scope

This implementation hardens fitmacros Premium access so the backend, not the UI, owns trial eligibility and billing entitlement decisions.

## Implemented decisions

- Premium access is resolved from Paddle-backed entitlement state and expiry timestamps.
- Active and trialing Paddle states must have a valid access window before fitmacros unlocks Premium.
- Returning users who already used the one-time trial are routed to paid-only checkout.
- The Go Premium page remains accessible for free, trialing, active, past-due, canceled-ending, and admin override states.
- The client no longer chooses Paddle price IDs directly for Premium checkout. It asks the backend for a checkout intent.
- `scheduledPremiumBillingReconciliation` is the explicit server-owned Premium billing reconciliation job. It runs every 6 hours and processes due `premiumBillingReconciliationQueue` records instead of scanning users or entitlement collection groups.
- Server-owned auto-log re-checks Premium eligibility defensively before creating scheduled logs.

## Trial policy

- One 14-day trial per fitmacros account.
- Trial evidence is recorded when a trialing subscription is synced from Paddle or discovered during checkout eligibility checks.
- After trial use, checkout mode becomes `paid_only`.
- Paid-only checkout requires Paddle no-trial price IDs to be configured in Functions environment variables.

## Required Paddle price configuration

The backend supports separate trial and no-trial prices:

- `PADDLE_PREMIUM_MONTHLY_TRIAL_PRICE_ID`
- `PADDLE_PREMIUM_ANNUAL_TRIAL_PRICE_ID`
- `PADDLE_PREMIUM_MONTHLY_NO_TRIAL_PRICE_ID`
- `PADDLE_PREMIUM_ANNUAL_NO_TRIAL_PRICE_ID`

The legacy values are retained for compatibility:

- `PADDLE_PREMIUM_MONTHLY_PRICE_ID`
- `PADDLE_PREMIUM_ANNUAL_PRICE_ID`

Do not point no-trial env vars at trial prices. That would reopen infinite trial abuse.


## Current sandbox Paddle price mapping — 2026-06-19

The active staging/sandbox Functions environment uses these Premium price roles:

- Monthly trial price: `pri_01ktrjq2n8rzwgh03nj3gbwjvn`
- Annual trial price: `pri_01ktrjs4znyhgnqmwjy12jj1nz`
- Monthly paid-only/no-trial price: `pri_01kvfs3h8zjghct4x7ww5ka8sx`
- Annual paid-only/no-trial price: `pri_01kvfs4kcjt0g95fzq6v8rp6c2`

For the current sandbox verification pass, the Paddle trial duration has been shortened in Paddle product/price configuration so Premium expiry and post-trial paid-only gating can be tested quickly. Do not change checkout logic for this; the backend should continue selecting trial versus paid-only prices from the one-trial eligibility model.

## Validation expectation

For future changes touching Premium billing, validate at minimum:

- `npm test -- src/domain/subscription.test.js src/stores/billingStore.selectors.test.js src/stores/billingStore.test.js src/lib/firebase/paddleBilling.test.js src/features/premium/PremiumPlansScreen.test.jsx src/components/premium/usePremiumPrompt.test.jsx src/features/public/publicContentRuntime.test.js`
- `cd functions && npm test`
- `npm run lint`
- `npm run build`

## Deployment expectation

Backend changes require Functions deployment for the new/changed checkout, webhook, sync, scheduled reconciliation, auto-log, Admin metrics, and account-deletion subscription checks.

Firestore indexes must be deployed because Premium reconciliation queries `premiumBillingReconciliationQueue` by `eligible + nextRunAt`. Existing entitlement indexes remain in the manifest for compatibility with previously shipped billing/admin logic.

## Reconciliation schedule and cost guardrails

- The explicit backend job is `scheduledPremiumBillingReconciliation`.
- It runs every 6 hours as a billing safety net. Paddle webhooks remain the primary real-time update path.
- The recurring job reads from `premiumBillingReconciliationQueue`, not from user profiles or entitlement collection-group scans.
- The main query is `eligible == true AND nextRunAt <= now`, ordered by `nextRunAt` and processed in bounded batches.
- Queue records are refreshed when Paddle sync/webhook/free-access writes update backend billing state, and by the `syncPremiumBillingQueueOnPremiumEntitlementWrite` trigger for entitlement writes.
- The queue stores lock metadata so overlapping job invocations do not process the same user at the same time.
- Failed queue records are retried with bounded exponential backoff instead of being retried in a tight loop.
- Free users are not scanned by the recurring job. Their queue record is disabled unless they have a billing lifecycle reason to reconcile.
- `nextRunAt`/`nextReconcileAt` is calculated by the backend whenever billing state changes:
  - active paid: around 24 hours before `currentPeriodEnd`
  - trialing: around 24 hours before `trialEndsAt`
  - past due: after the configured grace window
  - suspicious/missing expiry: immediately
  - free: null / disabled queue
- The previous `scheduledPremiumEntitlementExpirySweep` name should be treated as obsolete. If deployed from an older package, delete it after deploying `scheduledPremiumBillingReconciliation` so duplicate billing jobs do not run.
