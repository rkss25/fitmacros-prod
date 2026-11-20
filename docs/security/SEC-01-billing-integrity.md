# SEC-01 — Billing webhook integrity and provider-aware reconciliation

**Source batch:** FSA-001 (High), FSA-002 (Medium), and the RevenueCat webhook environment boundary (FSA-011, Medium conditional).  
**Owner:** Firebase Functions billing persistence and provider adapters; **not** UI, the Brain, user Firestore client writes, or Modernization Preview.  
**Reference:** `FITMACROS_FULL_SECURITY_AUDIT_2026-11-20.md`, audit-only baseline `7d6caef3560e4d04f54c5c6d94e493f595b0f732`.

## Behavior of this source change

1. Paddle uses the signed envelope's `event_id` and `occurred_at`. RevenueCat uses the authorized event's `id` and `event_timestamp_ms`. Arrival time is **not** substituted for missing event timestamps.
2. A Firestore transaction reads the user's entitlement **and** private subscription state, checks the accepted provider clock, then writes both together. Duplicate, older, equal-time-different-ID and stale-after-snapshot events do not update either document. These are idempotent acknowledgements, except malformed ordering metadata which fails closed for provider retry/investigation.
3. Paddle `transaction.completed` is a checkout hint and does **not** advance the subscription event clock; it updates pending metadata only while there is no established subscription. Idempotent replay of a committed event repairs failed queue/trial post-commit effects before marking the webhook processed. Paddle customer reconciliation remains provider-authoritative through the existing Paddle API. It records when the API snapshot fetch began and prevents an older in-flight snapshot from replacing an event applied afterward. Its no-customer and no-subscription free state also pass through the same transaction guard. Existing prices, trial eligibility, cancellation/grace definition, and user identity binding remain unchanged.
4. Cross-provider **free or pending** updates do not change a different provider's canonical billing state. A valid newer active event may change the canonical provider, preserving the existing ability to activate native billing.
5. A RevenueCat entitlement is *webhook-authoritative*. Its queue record is marked ineligible for the **Paddle-only** scheduled job. Legacy queued RevenueCat users are recognized from the canonical entitlement and disabled without querying Paddle or writing Paddle-free state. Queue refresh reads the current entitlement within its own transaction so an out-of-order Firestore trigger cannot restore a stale provider queue decision.
6. RevenueCat webhooks require an explicit server-side `REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS` comma-separated allowlist. Accepted values are `PRODUCTION` and `SANDBOX`; absent configuration returns HTTP 503 after authorization and wrong environment returns HTTP 403. No client parameter can override the allowlist. This guards test-store billing from being granted through a production-only endpoint.

## Release preconditions — do not deploy automatically

- **Required new non-secret setting:** in the target project's ignored `functions/.env`, configure `REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS=PRODUCTION` for a production-only endpoint. Use `SANDBOX` only for an isolated staging/test endpoint. A blank value intentionally disables RevenueCat webhook processing.
- Independently inspect the provider dashboard for actual RevenueCat webhook destination, event environments, app/project identification and UID isolation. There is currently **no RevenueCat REST authoritative reconciliation adapter** in the repository. Do not pretend the existing Paddle job can reconcile RevenueCat.
- Verify signed Paddle event envelopes include stable `occurred_at` and `event_id`; verify RevenueCat events include `id`, `event_timestamp_ms`, `environment` before activation.
- Run the full `npm --prefix functions test` suite from a verified local source checkout, plus Firestore emulator scenarios involving two synthetic users. Use controlled fake provider events: active/expired/canceled/renewed, duplicate IDs, reversed deliveries, concurrent writes, late provider snapshots, two billing providers and sandbox/live mismatch. Verify entitlement, private subscription state, trial flags and queue.
- Verify end-to-end native purchase/restore and web Paddle checkout/cancel in provider-approved staging, including expiry and delayed retries. Consider the impact on existing entitlement documents from before the new event clock. Review Cloud Logging for rejected malformed events.
- Only with **separate explicit release authorization**, configure the variable and deploy Firebase Functions. No secrets need to be rotated for this source correctness fix.

## Source validation and residual limitations

- **Synthetic unit checks** for the canonical pure event guard: 10 passed with Node 22 in an isolated local file fixture; includes duplicate, reverse-order, invalid timestamp, snapshot, cross-provider and environment cases.
- The new index source was parsed by a JavaScript syntax validator before creating a detached Git blob.
- Firebase emulator integration, deployed Firebase functions, signed real-provider delivery, native device and production evidence **not executed** in this source batch.
- Equal-time events with differing IDs are quarantined as ambiguous; resolve by obtaining provider truth, not guessing an ordering tie-breaker. No automated RevenueCat API fallback or webhook event replay tooling is introduced.
- This source fix does not replace broader multi-provider subscription aggregation or resolve all historical out-of-order states. A legitimately active subscription on multiple stores requires a future explicit product/billing policy. Do not invent one as a security hotfix.
- Do not label the production application secured until environment configuration, provider traffic, and emulator results have been independently verified.

## Rollback / recovery principle

If a staging issue appears, stop release and investigate the exact event clocks and provider payloads. Restore the last known good source via **a new non-force corrective commit**, preserving newer work; do not rewrite history or unilaterally weaken webhook verification, expose private state to client writes, or deploy an unreviewed fallback.
