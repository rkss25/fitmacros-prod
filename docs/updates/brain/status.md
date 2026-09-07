# fitmacros Product Intelligence status

Updated: 2026-09-07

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




## Universal migration Phase 1C — typed Brain/domain public contracts

Accepted: 2026-09-07

The React Native migration now adds explicit TypeScript contracts around the existing Brain/domain public boundary without changing Brain behavior. Canonical physiology, target, execution, observed-TDEE, memory, strategy, coaching, projection and presentation logic remains under `src/core/engine/**`; canonical product/domain rules remain under `src/domain/**`.

The migration type layer now names the stable product inputs used by the Brain — profile, target provenance/macros, daily history, weight history, program phases and date range — plus the stable top-level Brain output. These types are deliberately extensible and do not become formula, persistence, Firebase, UI or provider owners.

The frozen 31-scenario Brain catalog, public-engine consumer boundaries and Brain v2 hardening cases remain the regression authority. The Workflow 1 formal gate passed 56/56 test files, 404/404 tests and `tsc --noEmit`, so all seven controlling Phase 1C requirements are accepted. No behavior change, target auto-application, Firebase schema change, billing change, UI migration or native provider implementation was introduced by this contract work. Phase 1D data/Firebase/environment abstraction is now the active migration phase and must continue to treat the Brain as provider-neutral.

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

Phase 6B expanded the named Brain suite to 22 scenarios, including safe fat-crowding guidance on Today and memory-backed weekend prioritization in Insights. Phase 7D and its corrective hardening pass expand the current catalog to 31 scenarios.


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


## Brain v2 Phase 7A — Strategy contract and planner foundation

Implemented: 2026-07-18

The Brain now exposes an additive engine-owned strategy state under `src/core/engine/strategy/`. The strategy layer converts an already selected adaptive recommendation into one bounded multi-day plan without changing the recommendation itself or applying target changes.

The Phase 7A contract includes:

- one primary objective and at most two supporting objectives
- no more than three structured actions
- measurable success criteria and a deterministic review trigger
- a bounded horizon of up to 30 days
- deterministic strategy IDs that remain stable across repeated runs with the same objective, target, phase, and supporting context
- evidence IDs, signal IDs, decision IDs, confidence, source context, and reason codes
- explicit guardrails preventing automatic target changes, memory-only strategy creation, observed-TDEE-only strategy creation, or silent replacement of a manual active target

The initial planner supports the existing recommendation families:

- `fix_target_first` becomes a target-setup review strategy
- `improve_logging_first` becomes a seven-day evidence-building strategy
- calorie increase/decrease and target-realignment recommendations become review-only strategies that require a user decision
- `keep_current_target` becomes a seven-day stabilization strategy

Active, guidance-eligible Brain memory may add one supporting objective and one supporting action, but it cannot replace the primary objective or create a strategy without a recommendation. Supported memory context includes logging gaps, weekend drift, protein misses, fat crowding, calorie overshoot, and stable execution.

Phase 7A introduced the recomputable plan without persistence or UI. Phase 7B owns in-runtime lifecycle continuity and completion/replacement rules. Phase 7C now exposes the same active strategy through one shared Today/Insights presentation adapter, while cross-refresh persistence remains deliberately separate.

## Brain v2 Phase 7B — Strategy lifecycle and scenario regression

Implemented: 2026-07-20

The Brain strategy now has an engine-owned lifecycle contract that can start, continue, complete, be held by hysteresis, be replaced, or be invalidated. The lifecycle anchors the original review window, records strategy age and evidence trend, and prevents a newly fluctuating recommendation from replacing an active plan every day.

Phase 7B behavior includes:

- stable start and review-anchor dates across repeated engine runs
- same-day idempotency for active and terminal lifecycle states
- completion evaluation for logging, coverage, calendar-window, and explicit target-review criteria
- a three-day minimum hold window for non-urgent competing recommendations
- immediate replacement after active-target or program-phase changes, with context invalidation taking precedence over same-run completion
- evidence strengthening, stability, and weakening state
- review-time invalidation when evidence becomes unavailable
- one user-scoped transient in-memory strategy snapshot shared through the existing core-engine selector boundary

The lifecycle remains advisory. It cannot apply target changes, infer user approval, let memory create a strategy, or let observed TDEE become target authority. The current lifecycle snapshot is account-scoped but in-memory only, so it does not survive a full reload or synchronize across devices. No Firestore schema, local persistence, Function, or Projection behavior was added.

## Brain v2 Phase 7C — Shared Today and Insights strategy presentation

Implemented: 2026-07-21

Today and Insights now consume one shared engine-owned strategy presentation adapter. The adapter translates the active lifecycle strategy into a common current-focus title and surface-appropriate cards without putting strategy decisions or wording into either screen.

Phase 7C behavior includes:

- Today receives the immediate action plan, lifecycle status, and review point before its existing same-day guidance
- Insights receives the same focus title plus rationale, measurable success criteria, and the same review point before its existing range analysis
- active `started`/`continued`, `held`, and `replaced` states map to shared `In progress`, `Holding`, and `Updated` status treatment
- inactive, blocked, completed, and invalidated strategies are not presented as a current plan
- target-adjustment strategies remain explicitly review-only, and manual active targets remain unchanged
- exact review dates are not shown because lifecycle continuity is still transient; stable trigger-based wording avoids overstating persistence

No strategy persistence, Firebase resource, Function, target mutation, Projection change, or new screen-specific business logic was added.


## Brain v2 Phase 7D — Final strategy and data-window hardening

Initial implementation: 2026-07-27  
Corrective hardening implementation: 2026-08-05  
Release validation: Pending

The final Brain audit found focused integration gaps rather than a need to redesign or roll back the implemented Brain. Phase 7D and the approved 7D-R1 through 7D-R5 corrective passes close those code-level gaps while preserving recommendation ownership and all target-change guardrails.

Phase 7D now provides:

- one engine-owned inclusive 30-day coaching window for strategy, durable memory, and observed-TDEE evaluation
- complete separation between that coaching window and the reporting range selected in Insights
- range-aware history cache keys that include user, limit, start day, and end day
- active request identity and generation checks so stale account/range successes or failures cannot overwrite current coaching history
- targeted invalidation and refetch for bounded paginated caches that become underfilled after deletion, without disturbing unrelated ranges
- persisted target provenance using `engine_recommended`, `user_override`, or `legacy_unspecified`, with safe legacy-write compatibility
- real target-review and target-setup receipts from saved or retained target decisions
- same-day review completion and a seven-day terminal cooldown that ignores ordinary rolling-window fingerprint movement
- deterministic re-eligibility only after material target, program-phase, recommendation evidence, or cooldown changes
- explicit advisory treatment for memory-backed success criteria
- shared Today/Insights suppression of trace-backed duplicate recommendation cards while preserving independent important warnings
- privacy-safe Brain health telemetry through the existing consent-aware observability boundary
- 31 named product scenarios, including rolling-window terminal behavior, material context re-eligibility, reporting-range isolation, manual-target protection, review completion, memory support, warning preservation, and shared presentation
- sign-out and safe-recovery cleanup for memory, lifecycle, and review-progress state

The original Phase 7D scope changes frontend code and the Firestore target contract. The 2026-08-05 corrective delta changes engine/store/presentation/tests/documentation only. Neither scope changes Firebase Functions, Storage rules, billing, ads, nutrition formulas, Projection calculations, package dependencies, or native platform projects.

The Phase 7 implementation is code-complete against the verified corrective findings, but it is not yet production-complete: clean dependency installation, full lint/tests/build, dependency audits, the real Firestore emulator suite, and deployment approval remain pending. Projection modularization, deeper evidence/decision explainability, and Brain replay/health tooling remain separate Phase 8-10 work.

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
- deployment scripts select the exact `.nvmrc` runtime (currently Node 22.23.1) in Cloud Shell and local macOS environments before tests or deployment

Firebase Function source remains unchanged by this recovery. Phase 6C still provides durable memory only through the existing safe-consumption and no-target-authority boundaries.

