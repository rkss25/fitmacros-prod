# Brain v2 Phase 7D - Final strategy and data-window hardening

Initial implementation: 2026-07-27  
Corrective hardening implementation: 2026-08-05  
Release validation: Pending

## Purpose

Phase 7D closes the focused integration gaps identified by the final Brain v2 implementation audit. It does not redesign the Brain or introduce a new recommendation authority. The work hardens the existing Phase 1-7C architecture so Today, Insights, durable memory, observed TDEE, and strategy lifecycle operate from stable account-scoped inputs and consistent contracts.

The 2026-08-05 corrective hardening pass follows the approved sequence exactly:

- 7D-R1 - Terminal lifecycle material-evidence correction
- 7D-R2 - Account-safe coaching-history request completion
- 7D-R3 - Paginated cache mutation correctness
- 7D-R4 - Complete safe-recovery cleanup
- 7D-R5 - Scenario, presentation, telemetry, and documentation closure

## Canonical coaching window

Ongoing Brain coaching uses one fixed 30-day inclusive window owned by `src/core/engine/coaching/coachingWindow.js`.

- Today and the shared core-engine selector consume the account-scoped canonical coaching history.
- Insights continues to load the user-selected reporting range for charts, highlights, and range analysis.
- Changing the Insights reporting range does not change the daily logs or date range used by the active Brain strategy, durable memory, or observed-TDEE evaluation.
- The engine does not synchronize strategy, memory, or metabolism telemetry until the canonical history is loaded for the current account and current day.
- A failed first coaching-history read does not mark an empty new-account window ready.

## Range-aware history cache

History cache identity includes:

- user ID
- requested limit
- start day
- end day

Pagination keeps the original range, account changes cannot reuse another account's request key, and log mutations update only cached ranges that include the changed day. The dedicated coaching-history slice does not replace the range currently displayed by History or Insights.

The corrective pass adds two additional guarantees:

- each coaching-history request has an active request identity, so a late success or failure from an older account or older canonical range cannot commit over the current request
- deleting a summary from a bounded cache invalidates only that affected cache when it becomes underfilled and more data is available; the next read refills it while unrelated ranges retain their existing freshness

## Target provenance and review receipts

Persisted targets carry one explicit source:

- `engine_recommended`
- `user_override`
- `legacy_unspecified`

Onboarding recommendations save as `engine_recommended`; Profile edits save as `user_override`; legacy records are normalized as `legacy_unspecified`. Firestore rules validate the value when it is present while remaining compatible with approved legacy writes that omit provenance.

A successful target save or explicit decision to retain the current target records an account-scoped transient review receipt. The receipt is bound to the target that was reviewed, not only the newly created target record, so a strategy waiting for a user target review can complete on the same day as the actual decision. A receipt records completion of the review action only; it is not automatic approval and cannot apply a target change.

## 7D-R1 - Terminal lifecycle material-evidence correction

Completed and invalidated strategies remain terminal for a seven-day cooldown unless one of these changes materially:

- active-target context
- program-phase context
- recommendation-owned material evidence

The planner now keeps two separate fingerprints:

- the existing full evidence fingerprint for diagnostics and ordinary active-strategy comparison
- a dedicated material-evidence fingerprint containing recommendation type, evidence IDs, signal IDs, decision IDs, and supported memory pattern types

The material fingerprint deliberately excludes rolling window coordinates, generation dates, confidence-only movement, and the durable-memory source fingerprint. Advancing the canonical 30-day window by one day therefore does not restart a terminal strategy by itself. Re-eligibility remains deterministic after a genuine material context/evidence change or cooldown expiry.

Repeated evaluation of an unchanged terminal strategy on the same day returns the existing lifecycle snapshot unchanged, preserving same-day idempotency.

Same-day user review receipts are evaluated before the same-day idempotency return, so real decisions can close a review strategy immediately.

Memory-backed success criteria are explicitly advisory. They remain visible as supporting context but are excluded from the tracked completion count and cannot keep a strategy permanently open.

## 7D-R2 - Account-safe coaching-history request completion

Coaching-history reads now track the active account, canonical request key, and request generation. Success and failure handlers commit only when that request identity is still current.

This prevents:

- a late old-account request from replacing the current account's coaching history
- an older same-account canonical range from overwriting a newer day-window request
- a stale failure from clearing or downgrading a newer successful request

A failed refresh of the same usable range preserves the current coaching data while recording the failure state for the active request.

## 7D-R3 - Paginated cache mutation correctness

When deletion removes a day summary from a bounded cached range:

- complete final pages remain fresh
- unbounded ranges remain fresh after direct reconciliation
- a bounded cache that becomes underfilled while `hasMore` is true is marked stale
- the next normal read refetches and fills the missing position
- unrelated account/range caches keep their data and freshness

The correction remains in the daily-log store/cache layer and does not move pagination or data-access decisions into screens.

## 7D-R4 - Complete safe-recovery cleanup

Approved safe runtime recovery clears all transient Brain continuity state together:

- persisted-memory store state
- strategy lifecycle state
- target-review and target-setup progress receipts

The reset preserves authentication and billing persistence and does not add coaching decisions to bootstrap or recovery code. Normal sign-out and authentication loss continue to use the existing account-scoped cleanup boundaries.

## 7D-R5 - Scenario, presentation, telemetry, and documentation closure

### Shared guidance conflict policy

The engine presentation layer harmonizes active strategy cards with existing Today and Insights analysis. A same-family analysis card is suppressed only when it shares evidence/signal trace with the strategy or is an existing recommendation-owned duplicate.

Independent warning, danger, and critical cards without trace overlap are preserved even when they share a semantic family. Independent macro, range-quality, or same-day guidance therefore remains visible.

Both surfaces expose bounded suppression diagnostics for QA and observability while continuing to consume the same strategy title and plan.

### Privacy-safe Brain observability

The existing consent-aware observability path receives bounded Brain health events for:

- strategy lifecycle changes
- persisted-memory load and write outcomes
- observed-TDEE eligibility and rejection state
- strategy/analysis suppression on Today and Insights

Payloads contain codes, status, confidence, counts, and bounded reason lists only. They exclude raw food logs, weights, free-text notes, complete engine output, and account identifiers. Account IDs are used only as an in-memory deduplication scope and are not sent in event payloads. Telemetry remains downstream of the decision path and cannot alter Brain output.

### Scenario and architecture guardrails

The named Brain scenario catalog contains 31 product scenarios. Corrective coverage includes:

- terminal cooldown while the canonical 30-day window rolls forward
- target-context and program-phase material re-eligibility
- strategy selection, continuation, completion, and target-review completion
- manual-target protection and no automatic target changes
- custom Insights range isolation and Today/Insights presentation parity
- advisory durable-memory support
- weak logging and unreliable observed-TDEE behavior
- trace-backed duplicate suppression while preserving a distinct important warning

Additional store, recovery, presentation, telemetry, contract, and architecture tests cover stale request completion, paginated deletion refetching, account isolation, target provenance, safe-recovery cleanup, and privacy-safe event output.

## Deployment scope

The original Phase 7D implementation changes Firestore target contracts and frontend application code:

1. The fail-closed Firestore emulator suite must pass before production deployment.
2. Firestore rules/indexes require the repository-owned Firestore-only deployment workflow because Phase 7D target provenance rules are not confirmed deployed.
3. The frontend then requires publication through the existing StackBlitz/GitHub/Vercel workflow.

The 2026-08-05 corrective delta changes frontend/store/engine/tests/documentation only. It does not change Firestore rules, Firebase Functions, Storage rules, billing, ads, nutrition formulas, Projection calculations, package dependencies, or native platform projects.

No production deployment has been performed for this corrective pass. Release validation remains pending until clean dependencies are available and all required test, lint, build, audit, emulator, readiness, and release-planning gates complete successfully.

## Remaining Brain roadmap

Phase 7D is the completion gate for the Phase 7 strategy track, but it must not be declared production-complete until the pending release validations pass. The remaining roadmap is intentionally separate:

- Phase 8: Projection modularization and controlled consumption of Brain context
- Phase 9: deeper user-facing evidence and decision explainability
- Phase 10: replay tooling, Brain health dashboards, and operational QA
