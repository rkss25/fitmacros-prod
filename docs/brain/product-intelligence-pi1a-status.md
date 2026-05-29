# Product Intelligence PI-1A status

## Scope

PI-1A hardens the deterministic brain context contract without changing screen design or adding phase-aware coaching semantics.

## Implemented

- Added a shared range context builder in `src/core/engine/dailyContext/dailyContext.js`.
- Exposed range metadata for brain consumers: start/end dates, requested dates, total days, logged days, skipped days, coverage, confidence, range label, first logged day, and snapshot coverage.
- Updated `computeEngineBehavior` to use the shared range context and per-day target snapshots for calorie consistency/adherence.
- Updated behavior highlight/rule helpers to evaluate calorie and protein adherence against each day’s resolved target snapshot when available, with active target as fallback.
- Updated Insights smart analysis to build its analyzed range from the same range context so missing days after the first logged day are counted consistently in confidence wording.
- Extended tests for range context construction, per-day target adherence, highlight cards, and Insights missing-day wording.

## Intentionally not changed

- No UI redesign or component styling changes.
- No ProgramPhase coaching interpretation changes yet.
- No recommendation candidate/dedupe rewrite yet.
- No Projection logic changes yet.

## Next recommended phase

PI-1B or PI-2 should continue from this contract by centralizing recommendation candidates, dedupe keys, conflict rules, evidence, and screen eligibility.
