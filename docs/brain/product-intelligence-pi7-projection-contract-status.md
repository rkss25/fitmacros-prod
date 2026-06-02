# Product Intelligence PI7 — Projection path contract and influence model status

**Date:** 2026-06-02  
**Scope:** Projection Simulator / deterministic brain hardening  
**Source of truth:** `fitmacros-beta.zip` plus the approved implementation in this session

## Summary

PI7 completes the next safe Projection Simulator hardening step after the beta repository audit. The work focuses on the simulator/brain gaps only: path comparison data, report/PDF visibility, final influence controls, named constants, and targeted tests.

This is not a broad redesign and not a rewrite. Existing Baseline, Sustainable, and Adaptive path behavior is preserved and made more explicit through a first-class comparison contract.

## Implemented

### Projection path comparison contract

The engine now exposes a deterministic path comparison for:

- `baseline`
- `sustainable`
- `adaptive`

Each path includes:

- `id`
- `label`
- `description`
- `tone`
- `chartKey`
- `endingWeight`
- `gapToTarget`
- `averageIntake`
- `averageBalance`
- `averageWeeklyChange`
- `feasibility`
- `weeksToGoal`
- `targetLikelyReached`

This contract is available from the Projection core output and report/PDF document models.

### Report and PDF comparison

The in-app detailed report now includes a Path comparison section after the input/reference section. The PDF export mirrors that comparison section so the report explains the projection data rather than only showing the Adaptive path.

The report comparison is intentionally numeric and coach-readable:

- ending weight
- gap to target
- average intake
- average balance
- weekly change
- feasibility

### Final influence model

The user-facing simulator influence controls now use:

- Execution
- Calorie Bias
- Activity Bias
- Protein Bias
- Recovery Quality

Practical bias ranges are centralized as named constants:

- Calorie Bias: `-25%` to `+25%`
- Activity Bias: `-25%` to `+25%`
- Protein Bias: `-25%` to `+25%`
- Recovery Quality: `0%` to `100%`

Recovery Quality is displayed through four labels:

- Poor
- Limited
- Solid
- Strong

### Migration compatibility

The implementation preserves compatibility with existing legacy fields:

- `consistency` remains an alias for Execution.
- `proteinAdherence` remains an alias for Protein Bias support.
- `realistic`, `best`, and `worst` path aliases remain internally for compatibility while user-facing output uses Adaptive, Sustainable, and Baseline.

## Architecture notes

The implementation keeps the change inside the Projection/engine boundary:

- Core model assumptions live in `src/core/engine/projection/projectionConstants.js`.
- Projection calculations and report models remain engine-owned.
- UI controls remain in the Projection feature layer.
- PDF rendering remains in the Projection report export module.

No Firebase schema, persistence, routing, onboarding, food logging, billing, ads, or analytics behavior was changed.

## Validation performed

Passed:

- Targeted Projection/report tests: 5 files / 28 tests
- Targeted Projection ESLint
- `npm run build`
- `npm run lint:typography`
- `npm run lint:typography:contrast`
- `npm run readiness:style-ownership`
- `node ./scripts/check-generated-artifacts.mjs`

Timed out in this environment:

- Full `npm run lint`
- Full `npm run test`

Targeted alternatives for the touched Projection areas passed.

## Remaining future work

PI7 does not finish every long-term coaching-intelligence idea. The next safe steps are:

1. Split `projectionCore.js` into smaller focused modules once the new contract is accepted.
2. Add more recommendation candidates to the deterministic brain using existing evidence signals.
3. Consider using weight logs and program phases more directly in Projection scenarios.
4. Avoid persisting simulator reports/scenarios until the path and influence contract has been stable across a release cycle.
