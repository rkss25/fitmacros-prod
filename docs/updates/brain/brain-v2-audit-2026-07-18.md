# fitmacros Brain v2 Technical Audit

Audit date: 2026-07-18  
Repository baseline: Phase 6C persisted-memory constant-cost rules repository  
Implementation included in this report: Phase 7A strategy contract and planner foundation

## 1. Executive assessment

The current Brain v2 implementation is a strong, layered product-intelligence system rather than a collection of screen-specific heuristics. The code now separates physiology, active targets, behavior, execution, progress, program phases, metabolism, durable memory, recommendations, strategy, and presentation. It has deterministic evidence IDs, decision records, named end-to-end scenarios, conservative observed-TDEE safeguards, and a production-safe persisted-memory checkpoint.

The verified maturity score after Phase 7A is **8.6/10**.

This score reflects a system that is already substantially above a typical calorie-tracker rules engine, but is not yet a complete longitudinal coaching system. The remaining gap is not basic correctness. The remaining gap is strategy lifecycle continuity, cross-surface strategy presentation, projection integration, user-facing explainability, and operational QA/observability.

### Overall conclusion

- The Brain foundation is production-capable and architecturally credible.
- No broad rewrite is recommended.
- The safest route toward a near-10/10 Brain is incremental completion of the existing roadmap.
- Phase 7A correctly belongs in the core engine and does not require persistence or UI changes yet.
- Phase 7B and 7C are now the highest-value next steps.

## 2. Audit scope and method

This audit was performed against the actual current repository, not against earlier assumptions or phase notes.

The review covered:

- core engine orchestration and public boundaries
- physiology and target ownership
- behavior and execution-vs-plan separation
- progress and program-phase interpretation
- evidence and decision-ledger traceability
- recommendation selection
- Today and Insights analysis ownership
- observed-TDEE safety
- computed and persisted Brain memory
- Firestore memory security and deployment recovery
- strategy planning introduced in Phase 7A
- scenario and unit-test coverage
- store and Firebase boundaries
- documentation and release guardrails

Verification performed during Phase 7A included:

- ESLint on the complete repository
- 34 engine/architecture test files
- 263 passing engine/architecture tests
- targeted strategy contract and planner tests
- existing Brain scenario regression suite
- existing engine import-boundary test

The production Phase 6C deployment had already been verified in Cloud Shell with 42/42 Firestore emulator tests, successful Firestore rules/index deployment, and successful backend CORS verification.

## 3. Current architecture map

The Brain is orchestrated through `runCoreEngine()` in `src/core/engine/index.js`.

Current flow:

1. Validate the engine input contract.
2. Normalize profile and active-target inputs.
3. Compute physiology.
4. Build recommended, active, and aligned targets.
5. Resolve the active program phase.
6. Compute behavior from daily logs.
7. Compute weight progress.
8. Build execution state separating planned and actual intake.
9. Build guarded metabolism state.
10. Compute and reconcile durable Brain memory.
11. Build shared Brain context.
12. Compute adaptive analysis.
13. Select recommendations and produce a decision ledger.
14. Build the Phase 7A multi-day strategy state.
15. Build long-term coaching readiness.
16. Build presentation models.

This sequence is appropriate. Strategy is downstream of recommendations and upstream of future strategy presentation. It does not bypass target, evidence, memory, or recommendation ownership.

## 4. Verified phase status

### Phase 1 - Evidence foundation

Status: Complete and preserved.

Verified strengths:

- deterministic signals, evidence records, and decision IDs
- recommendation candidates carry evidence and confidence ownership
- selection and rejection are represented in a decision ledger
- evidence remains additive to existing recommendation payloads

Remaining limitation:

- evidence is richer than the current user-facing explanation layer

### Phase 2 - Execution-vs-plan separation

Status: Complete and preserved.

Verified strengths:

- planned targets and actual logged intake are separate states
- actual intake is used only when reliability is sufficient
- missing logs reduce confidence instead of being interpreted as eating failure
- daily target snapshots protect historical comparisons after target changes

Remaining limitation:

- execution reliability is not yet consistently explained to the user as part of strategy review

### Phase 3 - Scenario regression suite

Status: Complete and preserved.

Verified strengths:

- named product-like cases rather than only helper-level tests
- coverage across recommendations, execution, Today, Insights, program phases, memory, observed TDEE, and Projection
- deterministic fixtures and assertions

Current catalog:

- 22 named Brain scenarios

Remaining limitation:

- Phase 7A strategy output is unit/integration tested but not yet represented in lifecycle scenarios; that belongs in Phase 7B

### Phase 4 - Today surface decomposition

Status: Complete and preserved.

Verified strengths:

- Today logic is split into state, macros, actions, recurring patterns, template fit, candidates, copy, and orchestration
- the public `analyzeTodaySurface()` boundary remains stable
- business logic remains out of React screens

Remaining limitation:

- Today does not yet consume the strategy contract; that belongs in Phase 7C

### Phase 5 - Observed TDEE foundation

Status: Complete and preserved.

Verified strengths:

- formula TDEE remains authoritative
- minimum evidence-window and distributed weigh-in requirements
- target and physiology changes reduce confidence
- implausible estimates are rejected
- observed TDEE cannot trigger a target change alone

Remaining limitations:

- no user-facing explanation of observed-versus-formula TDEE
- Projection does not yet consume observed TDEE in a controlled way
- no multi-window longitudinal confidence model beyond memory context

### Phase 6A - Computed durable memory

Status: Complete and preserved.

Verified strengths:

- active, emerging, resolved, and insufficient states
- recurring risks and strengths are represented separately
- confidence, occurrences, independent weeks, support, contradiction, and evidence windows are explicit
- memory remains recomputable and cannot trigger target changes alone

### Phase 6B - Safe memory consumption

Status: Complete and preserved.

Verified strengths:

- only active guidance-eligible memory influences surfaces
- current evidence must independently support the same concern
- memory can reprioritize existing guidance but cannot invent target changes
- resolved memory can suppress stale warnings

### Phase 6C - Persisted durable memory

Status: Complete, deployed, and recovered safely.

Verified strengths:

- one bounded checkpoint at `users/{uid}/brain_memory/current`
- fresh computed evidence remains authoritative
- stale carried memory decays and target/phase changes reduce authority
- deterministic fingerprints prevent unchanged writes
- account switching and sign-out are isolated
- raw logs, raw weights, free-text notes, and full engine output are not persisted

Deployment-recovery lesson:

The original deep Firestore rule validation exceeded the platform expression budget. The corrected rule now enforces a constant-cost owner-only envelope, while detailed nested normalization remains in the pure engine/repository boundary. This is the correct architecture for an advisory derived cache.

Production verification:

- Firestore emulator: 42/42 tests passed
- maximum 12-pattern checkpoint: passed
- Firestore rules and indexes: deployed successfully
- Functions: not modified by the recovery deployment
- backend CORS verification: passed

### Phase 7A - Strategy contract and planner foundation

Status: Implemented in this repository.

The Brain now exposes `strategy` as an additive engine state.

Contract capabilities:

- one primary objective
- at most two supporting objectives
- at most three structured actions
- at most four success criteria
- deterministic strategy ID
- bounded horizon
- structured review trigger and fallback day
- confidence score and label
- evidence, signal, and decision IDs
- source recommendation, target, goal, phase, and memory context
- explicit non-persistence
- explicit no-auto-target-change guardrails

Initial recommendation-to-strategy mappings:

- `fix_target_first` -> repair target setup
- `improve_logging_first` -> improve logging consistency
- `consider_raising_calories` -> evaluate calorie increase
- `consider_lowering_calories` -> evaluate calorie decrease
- `consider_revised_recommendation` -> review target alignment
- `keep_current_target` -> stabilize current targets

Guarded memory may add one supporting objective for:

- recurring logging gaps
- recurring weekend drift
- recurring protein misses
- recurring fat crowding
- recurring calorie overshoot
- stable target execution
- consistent protein execution

Safety properties:

- memory cannot create a strategy without a recommendation
- observed TDEE cannot create a strategy by itself
- target-adjustment strategies produce review-only actions
- user decision is required before a target change
- actions cannot auto-apply or change targets
- manual active targets remain protected
- the strategy is recomputed and is not persisted in Phase 7A

## 5. Scorecard

| Dimension | Weight | Score | Assessment |
|---|---:|---:|---|
| Architecture and layering | 12% | 9.3 | Strong ownership boundaries and public engine contract |
| Evidence and decision traceability | 10% | 9.2 | Deterministic and audit-friendly |
| Execution-vs-plan correctness | 8% | 9.1 | Correct separation with reliability guards |
| Scenario regression quality | 8% | 8.8 | Strong product cases; strategy lifecycle scenarios remain |
| Today modularity | 7% | 8.9 | Well decomposed and regression protected |
| Metabolism and observed TDEE | 8% | 8.5 | Conservative and safe; limited downstream use |
| Durable memory | 12% | 8.8 | Strong reconciliation and persistence boundary |
| Strategy capability | 12% | 7.7 | Solid foundation; lifecycle and UI not yet complete |
| User-facing explainability | 7% | 7.2 | Rich internal evidence, limited surfaced explanation |
| QA and observability | 6% | 7.9 | Good tests and release gates; needs dedicated Brain diagnostics |
| Production hardening | 5% | 8.5 | Strong after recovery; deployment incident exposed rule-budget risk |
| Cross-surface coherence | 5% | 8.0 | Shared engine exists; strategy not yet rendered across surfaces |

Weighted result: **8.6/10**

## 6. Strongest aspects

### 6.1 Active targets are respected

The engine does not silently substitute recommended targets for user-selected active targets. This is essential for trust and avoids a common coaching-system failure where the product judges a user against a plan they did not choose.

### 6.2 Missing data is handled as uncertainty

The execution layer distinguishes missing evidence from poor execution. This prevents the Brain from producing overconfident calorie changes from sparse logging.

### 6.3 Evidence is a first-class contract

The recommendation system carries evidence IDs, signal IDs, decision IDs, confidence sources, and data-quality context. This enables future user explanations and internal debugging without reverse-engineering UI copy.

### 6.4 Memory is advisory rather than authoritative

Fresh computation wins. Persisted memory is used only for continuity when the current window is weak. The cache cannot grant access, change targets, or override current evidence.

### 6.5 Today logic is maintainable

The Today analysis is no longer concentrated in one large file. The decomposition reduces regression risk and makes later strategy integration feasible through focused modules.

### 6.6 Strategy is placed in the correct layer

Phase 7A is pure engine logic. It does not introduce Firebase access, React state, copy, or screen-specific behavior. This preserves the architecture.

## 7. Important remaining gaps

### 7.1 No strategy lifecycle yet

Phase 7A recomputes a strategy on every engine run. It does not yet know whether a strategy has started, continued, completed, weakened, or been replaced.

Effect:

- the strategy ID is stable for the same target/objective/context
- the generated review day can move forward on later runs
- completion cannot be recorded yet
- oscillation across changing evidence is not yet governed by a lifecycle state machine

Required Phase 7B work:

- start/continue/complete/replace states
- strategy age and review-window anchoring
- hysteresis to prevent daily switching
- target/phase-change invalidation
- evidence strengthening and weakening rules
- completion criteria evaluation
- named lifecycle scenarios

### 7.2 No shared strategy presentation yet

Today and Insights still render their existing guidance. They do not yet display the new strategy state.

Required Phase 7C work:

- shared presentation adapter derived from one strategy object
- Today shows the immediate action
- Insights explains objective, rationale, success criteria, and review timing
- no duplicate or contradictory guidance
- no new screen-specific strategy logic

### 7.3 Projection remains separate from strategy

Projection is modularized into several files, but it is still a separate planning domain. It does not consume the active strategy or observed-TDEE context through a unified contract.

Required Phase 8 work:

- define a controlled strategy-to-projection input boundary
- preserve scenario isolation
- keep observed TDEE advisory
- avoid making Projection the source of target truth

### 7.4 Explainability data is ahead of explainability UI

The engine has evidence, decisions, confidence, memory support, and now strategy reasons. Users cannot yet inspect most of this.

Required Phase 9 work:

- human-readable “why this strategy” explanation
- data-quality limitations
- what changed since the previous review
- evidence window and confidence summary
- clear distinction between recommendation and user-approved target change

### 7.5 Brain observability is indirect

General observability exists, but there is no dedicated Brain execution trace or admin QA surface.

Required Phase 10 work:

- bounded strategy/recommendation trace records without raw nutrition data
- scenario replay tooling
- decision distribution monitoring
- unexpected strategy churn detection
- memory persistence failure rates
- observed-TDEE eligibility and rejection metrics

## 8. Architectural risks to avoid

### Do not persist strategy prematurely

Phase 7A does not require Firestore. Persisting strategy before lifecycle rules are stable would create migration and stale-state problems.

### Do not let screens choose strategy objectives

Today and Insights should render a shared strategy contract. They should not independently decide the primary focus.

### Do not let memory create target recommendations

Memory may support a current objective, but fresh evidence and the recommendation layer must remain the authority.

### Do not allow observed TDEE to replace formula TDEE silently

Observed TDEE should remain a contextual estimate until a future explicit product decision changes that boundary.

### Do not merge strategy and Projection into one module

Strategy is coaching intent. Projection is scenario simulation. They should integrate through a controlled input/output boundary rather than share internal state.

### Do not broaden Phase 7B into UI work

Lifecycle should be stabilized in pure engine tests before any screen consumes it.

## 9. Recommended roadmap to near-10/10

### Phase 7B - Strategy lifecycle and scenario regression

Priority: Highest

Deliverables:

- lifecycle state contract
- review-window anchoring
- continuation and replacement rules
- completion criteria evaluation
- evidence-strengthening/weakening behavior
- target and phase invalidation
- deterministic lifecycle scenarios

Expected Brain score after completion: approximately 8.9/10

### Phase 7C - Shared Today and Insights strategy presentation

Priority: High

Deliverables:

- shared strategy presentation adapter
- one active-strategy summary contract
- Today immediate action
- Insights objective/rationale/review explanation
- no copy drift or duplicate actions
- accessibility and mobile checks

Expected Brain score after completion: approximately 9.1/10

### Phase 8 - Projection integration and modular hardening

Priority: High

Deliverables:

- explicit strategy/projection boundary
- controlled observed-TDEE context
- scenario comparison contract
- projection strategy alignment tests

Expected Brain score after completion: approximately 9.2/10

### Phase 9 - Explainability

Priority: High for trust

Deliverables:

- evidence explanation model
- confidence and limitation wording
- “what changed” review summary
- manual-target protection explanation
- strategy history presentation only after lifecycle is stable

Expected Brain score after completion: approximately 9.4/10

### Phase 10 - Brain QA and observability

Priority: Required before significant scale

Deliverables:

- decision telemetry
- strategy churn monitoring
- scenario replay tooling
- admin diagnostics
- persistence failure monitoring
- release acceptance dashboard

Expected Brain score after completion: approximately 9.5/10

A literal 10/10 should not be treated as a permanent state. A production intelligence system must continue adapting to new scenarios, user behavior, and evidence-quality failures. A realistic top-tier target is 9.3-9.6 with strong monitoring and controlled iteration.

## 10. Phase 7A acceptance assessment

Phase 7A meets its intended scope.

Accepted characteristics:

- engine-only implementation
- additive strategy output
- deterministic IDs
- bounded contract
- recommendation-owned primary objective
- guarded memory support
- manual-target protection
- no automatic target application
- no persistence
- no UI copy
- no Projection changes
- no Firebase changes
- no billing, ads, or native changes

Deferred intentionally:

- lifecycle persistence or continuity
- completion/replacement state machine
- Today/Insights rendering
- user-facing strategy copy
- Projection consumption
- admin diagnostics

## 11. Final recommendation

Proceed next with **Phase 7B only**.

The implementation should remain engine-first and should not touch Today or Insights UI until lifecycle behavior is protected by named scenario tests. The current repository is a sound foundation and should be evolved rather than redesigned.
