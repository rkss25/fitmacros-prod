# Brain v2 Phase 7D - Final strategy and data-window hardening

Implemented: 2026-07-27

## Purpose

Phase 7D closes the high-priority integration gaps identified by the final Brain v2 implementation audit. It does not redesign the Brain or introduce a new recommendation authority. The work hardens the existing Phase 1-7C architecture so Today, Insights, durable memory, observed TDEE, and strategy lifecycle operate from stable account-scoped inputs and consistent contracts.

## Canonical coaching window

Ongoing Brain coaching now uses one fixed 30-day inclusive window owned by `src/core/engine/coaching/coachingWindow.js`.

- Today and the shared core-engine selector consume the account-scoped canonical coaching history.
- Insights continues to load the user-selected reporting range for charts, highlights, and range analysis.
- Changing the Insights reporting range no longer changes the daily logs or date range used by the active Brain strategy, durable memory, or observed-TDEE evaluation.
- The engine does not synchronize strategy, memory, or metabolism telemetry until the canonical history is loaded for the current account and current day.
- A failed first coaching-history read does not mark an empty new-account window ready.

## Range-aware history cache

History cache identity now includes:

- user ID
- requested limit
- start day
- end day

Pagination keeps the original range, account changes cannot reuse another account's request key, and log mutations update only cached ranges that include the changed day. The dedicated coaching-history slice does not replace the range currently displayed by History or Insights.

## Target provenance and review receipts

Persisted targets now carry one explicit source:

- `engine_recommended`
- `user_override`
- `legacy_unspecified`

Onboarding recommendations save as `engine_recommended`; Profile edits save as `user_override`; legacy records are normalized as `legacy_unspecified`. Firestore rules accept only those values for active targets and target-history documents.

A successful target save or explicit decision to retain the current target records an account-scoped transient review receipt. The receipt is bound to the target that was reviewed, not only the newly created target record, so a strategy waiting for a user target review can complete on the same day as the actual decision.

## Strategy lifecycle completion

Completed and invalidated strategies now remain terminal for a seven-day cooldown unless one of these changes materially:

- active-target context
- program-phase context
- strategy evidence fingerprint

This prevents a completed plan from restarting the next day with the same evidence. Same-day user review receipts are evaluated before the same-day idempotency return, so real decisions can close a review strategy immediately.

Memory-backed success criteria are explicitly advisory. They remain visible as supporting context but are excluded from the tracked completion count and cannot keep a strategy permanently open.

## Shared guidance conflict policy

The engine presentation layer now harmonizes active strategy cards with existing Today and Insights analysis. A same-family analysis card is suppressed only when it shares evidence/signal trace with the strategy or is an existing recommendation-owned duplicate. Independent macro, range-quality, or same-day guidance remains visible.

Both surfaces expose bounded suppression diagnostics for QA and observability while continuing to consume the same strategy title and plan.

## Privacy-safe Brain observability

The existing consent-aware observability path now receives bounded Brain health events for:

- strategy lifecycle changes
- persisted-memory load and write outcomes
- observed-TDEE eligibility and rejection state
- strategy/analysis suppression on Today and Insights

Payloads contain codes, status, confidence, counts, and bounded reason lists only. They exclude raw food logs, weights, free-text notes, complete engine output, and account identifiers. Account IDs are used only as an in-memory deduplication scope and are not sent in the event payload.

## Scenario and architecture guardrails

The named Brain scenario catalog now includes 27 product scenarios, adding end-to-end coverage for:

- shared strategy presentation across different Insights reporting ranges
- manual-target protection during target review
- same-day completion from a real target-review receipt
- terminal cooldown across later days
- advisory durable-memory support criteria
- duplicate recommendation suppression

Additional architecture tests protect the canonical coaching-window boundary, range-aware caching, account isolation, target provenance, sign-out/recovery cleanup, and privacy-safe telemetry.

## Deployment scope

Phase 7D changes Firestore target contracts and frontend application code.

1. Run the Firestore-only deployment workflow first so active-target provenance is accepted in production.
2. Verify the existing backend endpoints.
3. Publish the same full repository through StackBlitz/GitHub/Vercel.

Firebase Functions, Storage rules, billing, ads, nutrition formulas, Projection calculations, and native platform projects are unchanged.

## Remaining Brain roadmap

Phase 7D completes the Phase 7 strategy and integration hardening gate. The remaining roadmap is intentionally separate:

- Phase 8: Projection modularization and controlled consumption of Brain context
- Phase 9: deeper user-facing evidence and decision explainability
- Phase 10: replay tooling, Brain health dashboards, and operational QA
