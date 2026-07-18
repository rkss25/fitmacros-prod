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

## Brain v2 Phase 6A — Computed durable Brain memory foundation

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

Phase 6A remains a computed foundation only:

- no Firestore collection or profile schema was added
- memory is not persisted
- memory does not change current recommendations, Today, Insights, or Projection output; active items are only marked eligible for future guidance integration
- memory cannot trigger target changes by itself
- persistence remains explicitly marked `computed_only_do_not_persist`

The named Brain scenario suite contains 21 Phase 6A scenarios, including active weekend memory, missing-data separation, and recent improvement resolving an older overshoot pattern.

## Brain v2 Phase 6B — Safe memory consumption

Implemented: 2026-07-16

The computed memory model is now consumed through a guarded engine-owned guidance bridge. This keeps memory inside the Brain while allowing mature patterns to influence prioritization only when the current Today or Insights evidence independently supports the same concern.

Safe consumption rules:

- active, guidance-eligible memory may add a modest priority boost and evidence IDs to an already valid Today or Insights candidate
- active fat-crowding memory may prefer the existing `lean_recovery` Today action family only when the current day is already constrained and the current macro state independently supports that action
- active weekend drift, calorie overshoot, protein miss, fat crowding, logging gap, stable execution, and protein-consistency memory may reinforce matching Insights cards
- resolved weekend or recurring-pattern memory suppresses the outdated recurring warning rather than keeping stale coaching active
- recurring logging-gap memory caps historical guidance confidence so missing data is not presented as confident food-behavior coaching
- matching active memory may attach evidence to an independently selected adaptive recommendation, but it does not change recommendation type, priority, target values, or selection rules

The memory guidance contract exposes active/resolved pattern types, evidence and signal IDs, confidence, confidence caps, preferred action family where safely applicable, and explicit target-change prohibition.

Phase 6B remains deliberately narrow:

- no memory persistence or Firestore schema was added
- no new user-facing copy was introduced; existing Today and Insights language is reused
- memory cannot create a recommendation by itself
- memory cannot independently change calorie or macro targets
- observed-TDEE and program-phase memory remain context-only and are not guidance-eligible
- Projection behavior is unchanged

The named Brain scenario suite now contains 22 scenarios, including safe fat-crowding guidance on Today and memory-backed weekend prioritization in Insights.


## Brain v2 Phase 6C — Persisted durable memory

Implemented: 2026-07-16

The Brain now supports one bounded, versioned derived-memory checkpoint per user at `users/{uid}/brain_memory/current`. The persisted document is a cache of explainable engine output, not a second source of coaching truth. Every engine run still computes memory from the history currently available, then reconciles that fresh result with a compatible checkpoint.

Durability rules:

- fresh computed evidence remains authoritative whenever the current window is strong enough to judge the pattern
- persisted memory may carry an active, resolved, or emerging pattern only when the current loaded window is short or too weak to recompute it safely
- carried confidence decays with age and is reduced after target or program-phase changes
- recent computed contradiction or resolution wins over older persisted support
- incompatible schema, engine, guidance, durability, or source-fingerprint versions are ignored safely
- persisted memory cannot create a recommendation, override observed-TDEE safeguards, or trigger calorie/macro target changes

Persistence safety:

- one document is used rather than one document per pattern
- at most 12 normalized patterns are stored
- raw food entries, weight logs, full engine output, free-text notes, and UI copy are not stored
- writes occur only for eligible computed windows and changed deterministic fingerprints
- duplicate in-flight writes are suppressed and subsequent changed writes are throttled for 15 minutes
- sign-out and approved local recovery clear the local memory store
- account deletion already recursively removes the user document and all subcollections, including Brain memory

Architecture remains layered:

- `src/core/engine/memory/` owns the pure durable contract, versioning, decay, and reconciliation
- `src/lib/firebase/brainMemoryRepo.js` owns the Firestore path and read/write operations
- `src/stores/brainMemoryStore.js` owns loading, caching, throttling, and synchronization
- screens continue to consume the engine through store selectors and do not read or write Brain memory directly

Phase 6C adds no new user-facing memory UI or coaching copy. Today and Insights continue using the Phase 6B guarded-consumption rules, and Projection remains unchanged.


## Current risk areas

- Simulator/Projection and guidance logic are high-value areas and should not be broadly refactored during unrelated UI work.
- Any future intelligence work should start with a fresh audit of the actual current engine/domain files before implementation.

## Removed historical docs

The old PI phase notes were documentation-only and were removed to reduce repo noise. They should not be treated as source of truth over current code.

## Phase 6C deployment recovery hardening

Implemented in repository: 2026-07-17

The first production deployment attempt exposed two workflow defects rather than a Brain-logic defect: the original persisted-memory rule performed too many deep checks across up to 12 patterns and exceeded Firestore's 1,000-expression request limit, while the previous backend deploy script could continue to Firebase deployment after a separately run emulator suite had failed.

The recovery keeps the Phase 6C memory contract unchanged while making deployment safe:

- owner-only access, one `current` checkpoint, version checks, a bounded top-level shape, and a 12-pattern cap remain enforced in Firestore rules
- nested pattern contents are intentionally opaque to Firestore Security Rules, so the rule evaluation cost is constant whether the cache contains one or twelve patterns
- every nested pattern is normalized in the pure engine/repository boundary before write and again before consumption; unsupported types are dropped, malformed values are bounded, fingerprints are checked, and `canTriggerTargetChangeAlone` is always forced to `false`
- persisted memory remains advisory only: it cannot authorize access, create guidance without current evidence, or independently change targets
- every repo-owned deploy containing Firestore rules now runs the emulator suite before any Firebase resource is changed
- a Firestore-only deployment path updates rules and indexes without reinstalling, testing, updating, or deleting Functions
- deployment scripts select the exact Node 22 major in Cloud Shell and local macOS environments before tests or deployment

Firebase Function source remains unchanged by this recovery. Phase 6C still provides durable memory only through the existing safe-consumption and no-target-authority boundaries.
