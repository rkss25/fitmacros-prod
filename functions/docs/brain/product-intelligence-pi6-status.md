# Product Intelligence PI-6 Status — Long-term coaching readiness

Status: Completed for this phase gate.

## Scope completed

PI-6 prepares the deterministic brain for future long-term coaching without adding UI, persistence fields, Firestore rules, or schema changes.

Completed work:

- Added a shared long-term coaching readiness model under the engine layer.
- Added deterministic cadence readiness for future coaching checks.
- Added recurring issue signals based on repeated calorie-direction behavior.
- Added improvement signals for logging coverage, calorie consistency, calorie adherence, and phase-aligned weight trend.
- Added plateau-risk readiness using execution quality plus weight-trend direction.
- Added phase-transition readiness using active ProgramPhase duration, logging coverage, and weight trend availability.
- Added data-readiness reporting so future coaching can see what evidence is missing before making stronger claims.
- Added explicit persistence readiness showing that this phase requires no new saved fields.
- Exposed the model through `runCoreEngine()` as `coachingReadiness`.
- Added tests for weekly coaching readiness, observation mode, recurring phase-alignment issues, plateau pressure, inactive phase-transition readiness, engine orchestration, and empty contracts.

## Intentional non-changes

- No new Firestore schema.
- No Firestore rules changes.
- No cached coaching memory documents.
- No UI cards, panels, or screen layout changes.
- No new user-facing wording in Today, Insights, History, or Projection.
- No ProgramPhase persistence changes.
- No recommendation candidate selection changes.
- No assumptions about historical coaching state that is not persisted.

## Architecture notes

Long-term coaching readiness lives in:

```text
src/core/engine/coaching/coachingReadiness.js
```

This keeps future coaching preparation inside the deterministic engine rather than inside screen folders. The module returns structured facts and readiness states, not UI prose.

The new engine output is additive:

```text
engineOutput.coachingReadiness
```

Existing screens do not consume it yet. Future phases can wire it into UI only after separate approval.

## Data model readiness decision

PI-6 intentionally does not add persisted fields. The current saved model is sufficient to prepare deterministic coaching readiness from:

- daily logs and day context snapshots
- target context
- weight trend input
- active ProgramPhase context

Future persisted coaching memory may be useful later, but must be designed separately with:

- read compatibility
- Firestore rules
- schema compatibility tests
- migration/fallback behavior
- clear retention/update cadence

## Validation performed

```text
npm ci --no-audit --prefer-offline
npm run lint
npm run test -- src/core/engine/coaching/coachingReadiness.test.js src/core/engine/programPhase/phaseInterpretation.test.js src/core/engine/programPhase/programPhase.test.js src/core/engine/context/engineContext.test.js src/core/engine/adaptive/adaptive.test.js src/core/engine/surfaceAnalysis.test.js src/core/engine/index.test.js src/core/engine/contracts.test.js src/core/engine/presentation/presentation.test.js src/features/projection/lib/projectionGuidance.test.js
npm run build
npm run readiness:style-ownership
node ./scripts/check-generated-artifacts.mjs
```

## Next phase gate

PI-6 completes the Product Intelligence ladder described in the planning PDF. Before starting any next work, perform a new verified audit and choose the next product-safe phase explicitly rather than silently extending the brain scope.
