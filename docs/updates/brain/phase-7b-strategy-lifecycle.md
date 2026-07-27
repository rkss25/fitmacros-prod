# Brain v2 Phase 7B — Strategy lifecycle and scenario regression

Implemented: 2026-07-20

## Purpose

Phase 7B turns the Phase 7A strategy plan into a bounded lifecycle that can start, continue, complete, be held by hysteresis, be replaced, or be invalidated. The lifecycle remains engine-owned and does not introduce user-facing strategy UI or Firestore persistence.

## Architecture

- `src/core/engine/strategy/strategyLifecycleTypes.js` defines lifecycle events, evidence trends, and the minimum hold window.
- `src/core/engine/strategy/strategyLifecycleContract.js` normalizes the public lifecycle state.
- `src/core/engine/strategy/strategyLifecycle.js` evaluates continuation, completion, hysteresis, replacement, and invalidation.
- `src/stores/brainStrategyLifecycleStore.js` keeps one account-scoped transient strategy snapshot in memory so repeated engine runs can preserve the review anchor without adding persistence.
- `src/stores/coreEngine.selectors.js` passes the previous transient strategy back into the engine and synchronizes the latest lifecycle output.

## Lifecycle behavior

- A new plan starts with one anchored `startedOnDayKey` and review day.
- Repeated runs for the same strategy preserve the original review window instead of moving it forward.
- Same-day reevaluation is idempotent, including completed and invalidated terminal states, so store synchronization cannot immediately restart a finished strategy.
- Logging-first strategies complete only after the required complete logging days and coverage are achieved within the anchored strategy window.
- Calendar-window strategies complete only after the anchored review day and required criteria are satisfied.
- Target-review strategies require an explicit review-completion signal; target changes are never inferred as approval.
- A competing recommendation is held during a three-day minimum window unless target setup becomes unsafe, the target/program phase changes, or the review window is due.
- Target or active program-phase changes immediately invalidate the previous strategy context and start the new candidate with replacement traceability, even when the prior strategy's completion criteria become eligible on that same run.
- Evidence strengthening, stability, and weakening are recorded without granting target-changing authority.
- Missing current evidence may temporarily hold an active strategy, but an unrecoverable strategy is invalidated when its review window arrives.

## Safety boundaries

- Strategy remains advisory and cannot auto-apply target changes.
- Manual targets remain protected.
- Memory cannot create a strategy independently.
- Observed TDEE cannot create a strategy independently.
- Strategy lifecycle is transient only. It preserves continuity during the active app runtime, but intentionally does not survive a full reload or move across devices. No Firestore collection, local-storage key, migration, or backend function was added.
- Today and Insights do not render the lifecycle yet; shared presentation remains Phase 7C.
- Projection behavior remains unchanged.

## Regression coverage

Named lifecycle tests cover:

- start and review anchoring
- same-strategy continuation
- same-day idempotency
- completion criteria and terminal-state same-day idempotency
- early candidate hysteresis
- replacement after the hold window
- target-change replacement, including context-change precedence over same-run completion
- program-phase replacement
- evidence strengthening and weakening
- review-time invalidation when current evidence is unavailable
- account-scoped transient store behavior
- engine and selector integration

## Follow-on status

Phase 7C is implemented. Today and Insights now consume one engine-owned strategy presentation adapter, while Phase 7B lifecycle continuity remains intentionally transient and non-persistent.
