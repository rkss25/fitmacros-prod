# fitmacros Product Intelligence status

Updated: 2026-07-16

## Purpose

This document replaces the old PI1-PI7 phase-note stack with one concise status page. The current code remains the source of truth for Product Intelligence behavior.

## Current direction

- Keep guidance centralized in shared/domain intelligence layers instead of duplicating coaching logic inside screens.
- Today, Insights, and Simulator should consume shared analysis outputs where practical.
- Guidance should respect the user's active targets and should not force alignment with recommended onboarding targets when the user has manually chosen targets.
- Product Intelligence should remain concrete, non-generic, and macro-aware.

## Preserved principles

- Avoid putting business logic into UI components.
- Keep physiology, targets, behavior, execution, recommendations, and presentation boundaries clear.
- Keep adherence capped and target-aware.
- Keep future coaching/marketplace ideas separate from current tracking logic until explicitly approved.


## Brain v2 Phase 1 — Evidence foundation

Implemented: 2026-07-14

The Brain now has an engine-owned evidence foundation under `src/core/engine/evidence/`. The layer introduces deterministic evidence primitives for signals, evidence records, data quality, recommendation decisions, and decision ledgers. Recommendation output remains backward compatible: existing `primary`, `suggestedAdjustment`, `candidates`, `selectedCandidates`, and candidate `payload` fields are preserved.

Adaptive recommendation candidates now also carry additive traceability metadata:

- `evidenceIds` and `signalIds` for deterministic references.
- `brainSignals` for the contributing target, execution, outcome, and recommendation signals.
- `brainEvidence` for grouped recommendation-basis records.
- `dataQuality` for coverage/trend confidence.
- `decision` and `decisionLedger` for selected recommendation traceability.
- `confidenceSource` so future QA/debugging can identify the confidence owner.

This phase intentionally does not add UI explainability, persistence, observed TDEE, durable memory, Today decomposition, or Projection decomposition. Those remain later Brain phases.

## Brain v2 Phase 2 — Execution-vs-plan separation

Implemented: 2026-07-14

The Brain now has a first-class execution state under `src/core/engine/execution/`. This layer separates:

- `planned` targets — average calories and macros the user intended to follow across the evaluated range.
- `actual` execution — average logged calories and macros from logged days only.
- `reliability` — logging coverage, logged-day volume, confidence, and whether actual logged intake is strong enough to drive adaptive interpretation.
- `deltas` — logged average intake versus planned target averages.
- `outcome` readiness — whether weight-trend outcome data is available.

Adaptive phase energy interpretation now uses actual logged intake when execution reliability is sufficient. When logging coverage or logged-day volume is weak, adaptive analysis falls back to the planned active target and records that the execution data was not reliable enough for actual-intake judgment.

The behavior engine remains backward compatible, but now also exposes clearer additive fields:

- `loggedDayCalorieAdherence` for adherence across logged days only.
- `strictRangeCalorieAdherence` for the legacy strict range view where missing logs reduce the score.
- `executionReliability` so missing logs reduce confidence instead of being silently treated as eating failure.

This phase intentionally does not add observed TDEE, durable coaching memory, persistence, UI explainability, Today decomposition, or Projection decomposition. Those remain later Brain phases.

## Brain v2 Phase 3 — Scenario regression suite

Implemented: 2026-07-14

The Brain now has a named deterministic scenario suite under `src/core/engine/scenarios/`. This suite protects end-to-end Brain behavior across core engine orchestration, recommendations, evidence, execution-vs-plan separation, Today guidance, Insights guidance, daily target snapshots, active program phases, and Projection realism checks.

The scenario catalog intentionally mirrors product-like coaching cases rather than isolated unit inputs:

- low logging coverage should block confident target adjustment and preserve missing-data evidence.
- strong cut execution with a flat weight trend should preserve a calorie-tightening recommendation.
- cut days that go over target but remain below TDEE should keep the TDEE context in Today guidance.
- gain and cut program phases should preserve execution-vs-plan warnings when actual intake contradicts the phase.
- Insights should preserve high-variance, weekend-drift, and pattern-confidence signals.
- Today should avoid protein-crowding mistakes and prefer leaner finish suggestions when fat is already tight.
- daily target snapshots should protect historical execution comparisons when targets changed mid-range.
- Projection should continue flagging unrealistic target-date timelines without moving logic into UI.

This phase is test-foundation work only. It does not change formulas, copy, UI rendering, Firebase, billing, ads, native behavior, Today decomposition, Projection decomposition, observed TDEE, durable memory, or strategy output.

## Brain v2 Phase 4 — Today surface decomposition

Implemented: 2026-07-16

The Today analysis is now decomposed under `src/core/engine/surfaceAnalysisModules/today/` while preserving the existing `analyzeTodaySurface()` compatibility boundary and user-facing output. The previous 1,071-line `today.js` file is now a thin re-export, and focused modules own the responsibilities that were previously concentrated together:

- `todayState.js` owns calorie-runway state, TDEE context, and constrained-room carry logic.
- `todayMacros.js` owns remaining-macro classification.
- `todayActionFamilies.js` owns Today action-family selection and day-state action routing.
- `todayRecurringPatterns.js` owns recurring-pattern lines and duplicate-line suppression.
- `todayTemplateFit.js` owns template scoring, portion evaluation, filtering, and ranking.
- `todayCandidates.js` owns recommendation-candidate shaping and selection.
- `todayCopy.js` owns the existing deterministic Today titles, descriptions, detail lines, status labels, and template wording.
- `todaySurface.js` remains the orchestration layer that combines the focused modules into the unchanged Today card contract.

This was a behavior-preserving architecture phase. Existing Today and Brain scenario tests remain the regression boundary, and focused tests now protect state classification, action-family selection, recurring-pattern suppression, and template fit. A deterministic parity check also confirmed identical Today output across 1,000 generated cases before and after decomposition.

This phase intentionally does not change nutrition formulas, recommendation wording, UI rendering, stores, Firebase, billing, ads, native behavior, Insights, Projection, observed TDEE, durable memory, or strategy output.

## Brain v2 Phase 5 — Observed TDEE foundation

Implemented: 2026-07-16

The Brain now has an engine-owned metabolism state under `src/core/engine/metabolism/`. The model combines actual logged intake with weight-trend evidence to estimate observed TDEE only when the evidence window is sufficiently mature.

The metabolism contract is deliberately conservative:

- formula TDEE remains the active physiology value and is never silently replaced.
- observed TDEE requires at least a 14-day window, sufficient logged-day coverage, reliable actual-intake execution data, and weight entries distributed across both ends of the window.
- 21-day windows with stronger log and weigh-in volume can reach high confidence; shorter or noisier valid windows remain moderate or low confidence.
- target changes, physiology changes, sparse weigh-ins, and noisy weight history reduce confidence.
- implausible estimates are rejected rather than clamped into a believable-looking number.
- observed TDEE cannot trigger a target change alone and cannot override formula TDEE.

The engine now exposes additive metabolism fields including formula TDEE, observed estimate, confidence, evidence window, data quality, energy-balance derivation, evidence IDs, recommended use, and explicit safety flags. Adaptive analysis may inspect this context, and recommendation evidence includes the metabolism signal, but recommendation-selection rules do not yet use observed TDEE to change calories.

The named Brain scenario suite now includes observed-TDEE cases for insufficient logging, mature stable-weight estimation, and confidence reduction after target changes.

This phase intentionally does not add UI display, persistence, automatic target changes, Projection consumption, Insights copy, durable memory, or strategy output.

## Brain v2 Phase 6 — Computed durable Brain memory foundation

Implemented: 2026-07-16

The Brain now exposes an engine-owned computed memory state under `src/core/engine/memory/`. Memory is derived from the current historical inputs and is deliberately recomputable rather than persisted.

The initial memory contract supports:

- recurring weekend drift
- recurring calorie overshoot
- recurring protein misses
- recurring fat crowding
- recurring logging gaps
- stable calorie-target execution
- consistent protein execution
- program-phase response
- guarded observed-TDEE context that remains emerging until independent windows can confirm it

Each memory item carries deterministic IDs, classification, status, direction, occurrences, eligible observations, occurrence rate, independent-week count, confidence, evidence window, supporting/contradicting day keys, evidence IDs, and safety flags.

Memory status is intentionally conservative:

- `active` means the pattern repeated across enough observations and independent weeks with adequate evidence quality.
- `emerging` means there is a signal, but it is not mature enough to guide behavior.
- `resolved` means older evidence supported the pattern but recent evidence contradicts it strongly enough to mark improvement/decay.
- `insufficient` means data quality blocks a confident food-behavior interpretation.

Missing logs are modeled separately from eating behavior. Weak logging can create a logging-reliability memory while blocking calorie/macro behavior memories. Target and program-phase changes reduce memory confidence. A single observed-TDEE window cannot become durable metabolism memory by itself.

Phase 6 remains a computed foundation only:

- no Firestore collection or profile schema was added
- memory is not persisted
- memory does not change current recommendations, Today, Insights, or Projection output; active items are only marked eligible for future guidance integration
- memory cannot trigger target changes by itself
- persistence remains explicitly marked `computed_only_do_not_persist`

The named Brain scenario suite now contains 21 scenarios, including active weekend memory, missing-data separation, and recent improvement resolving an older overshoot pattern.

## Current risk areas

- Simulator/Projection and guidance logic are high-value areas and should not be broadly refactored during unrelated UI work.
- Any future intelligence work should start with a fresh audit of the actual current engine/domain files before implementation.

## Removed historical docs

The old PI phase notes were documentation-only and were removed to reduce repo noise. They should not be treated as source of truth over current code.
