# Product Intelligence PI-1 status

## Scope

PI-1 hardens the deterministic brain context contract without changing screen design, persistence shape, recommendation selection, or phase-aware coaching semantics.

This phase completes the context-contract layer required before PI-2 recommendation candidate selection.

## Implemented

- Added a shared range context builder in `src/core/engine/dailyContext/dailyContext.js`.
- Exposed range metadata for brain consumers: start/end dates, requested dates, total days, logged days, skipped days, coverage, confidence, range label, first logged day, and snapshot coverage.
- Updated `computeEngineBehavior` to use the shared range context and per-day target snapshots for calorie consistency/adherence.
- Updated behavior highlight/rule helpers to evaluate calorie and protein adherence against each day’s resolved target snapshot when available, with active target as fallback.
- Updated Insights smart analysis to build its analyzed range from the same range context so missing days after the first logged day are counted consistently in confidence wording.
- Added `src/core/engine/context/engineContext.js` as the stable brain context contract for PI-1:
  - `context.range`
  - `context.target`
  - `context.programPhase`
- Added top-level `context` output to `runCoreEngine` and the empty engine contract.
- Included the brain context in the store selector contract layer so future surfaces can consume it without recomputing it.
- Added tests for range context construction, per-day target adherence, highlight cards, Insights missing-day wording, and the top-level engine context contract.

## Completed PI-1 contract areas

| Contract area | Status |
| --- | --- |
| Range context | Complete for current deterministic brain needs. |
| Logged/skipped/coverage/confidence | Complete and shared through `dailyContext` plus top-level `context.range`. |
| Target context | Complete as a stable contract wrapper around active/recommended target state and snapshot coverage. |
| ProgramPhase context | Complete as a stable read-only context wrapper around the resolved active ProgramPhase. |
| Missing ProgramPhase compatibility | Covered through safe default context values. |
| UI compatibility | No UI layout or styling changes. |

## Intentionally not changed

- No UI redesign or component styling changes.
- No ProgramPhase coaching interpretation changes yet.
- No recommendation candidate/dedupe rewrite yet.
- No Projection logic changes yet.
- No persistence/rules/schema changes.

## Next phase gate

PI-1 is complete enough to move to PI-2 only after validation passes.

PI-2 should centralize recommendation candidates, dedupe keys, conflict rules, evidence, and screen eligibility while consuming the PI-1 context contract instead of recomputing range, target, or ProgramPhase facts.
