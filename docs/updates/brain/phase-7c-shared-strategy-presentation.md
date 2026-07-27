# Brain v2 Phase 7C — Shared Today and Insights strategy presentation

Implemented: 2026-07-21

## Purpose

Phase 7C exposes the active Phase 7A/7B strategy through one engine-owned presentation adapter so Today and Insights can render the same objective, action plan, rationale, progress criteria, and review trigger without duplicating coaching decisions inside screens.

## Architecture

- `src/core/engine/presentation/strategyPresentation.js` translates the normalized `brain_strategy_v1` contract into shared presentation cards.
- `src/core/engine/presentation/surfacePresentation.js` prepends strategy-owned cards to the existing Today and Insights analysis while preserving each surface's established analysis output.
- Today continues consuming `buildTodaySurfacePresentation()` through its existing guidance builder.
- Insights continues consuming `buildInsightsSurfacePresentation()` through its existing analysis builder.
- Both surfaces continue rendering through the shared guidance-card/list system; no screen-specific strategy component or screen-owned strategy wording was added.

## Surface ownership

Today owns the immediate strategy action and review point. It presents:

- one shared current-focus title
- the immediate action plan
- the lifecycle status
- the review trigger

Insights owns the explanation of the same active strategy. It presents:

- the same current-focus title
- the complete action plan
- why the strategy was selected
- how success is assessed
- the review trigger

Existing same-day Today guidance and range-based Insights analysis remain intact and follow the strategy cards.

## Lifecycle presentation

- Active strategies are visible.
- `started` and `continued` strategies display as `In progress`.
- `held` strategies display as `Holding` and use warning treatment when evidence has weakened.
- `replaced` strategies display as `Updated`.
- Inactive, blocked, completed, and invalidated strategies are not presented as a current plan.

Phase 7B lifecycle continuity is still transient and in-memory. Phase 7C therefore uses stable review-trigger language rather than presenting exact persisted dates or pretending cross-refresh continuity exists.

## Safety boundaries

- Target changes remain review-only and require a user decision.
- Manual active targets remain explicitly protected in the explanation.
- Strategy presentation does not mutate engine output, target state, memory, or lifecycle state.
- Memory and observed TDEE still cannot create a strategy independently.
- No Firestore schema, local-storage key, Firebase Function, or new persistence workflow was added.
- Projection remains unchanged.

## Regression coverage

Tests protect:

- identical current-focus titles on Today and Insights
- immediate-action presentation on Today
- rationale, progress, and review presentation on Insights
- review-only calorie-adjustment language
- manual-target protection
- terminal-strategy suppression
- weakened-evidence warning treatment
- preservation of existing Today and Insights analysis cards
- shared status-chip mapping for `In progress`, `Updated`, and `Holding`
- the public engine import boundary for feature-level integration tests

## Next Brain phase

The strategy foundation, lifecycle, and shared presentation are now complete. The next major Brain work should move to Projection modularization, followed by broader explainability and production observability, unless a focused strategy-persistence requirement is approved first.
