# Product Intelligence PI-5 Status — ProgramPhase-aware guidance

Status: Completed for this phase gate.

## Scope completed

PI-5 makes the deterministic brain interpret guidance through the active ProgramPhase when one exists. This phase does not add new persistence fields, UI layouts, or screen-specific presentation behavior.

Completed work:

- Added a shared ProgramPhase interpretation helper under the engine ProgramPhase layer.
- Added deterministic energy-balance interpretation for cut, gain, maintenance, and recomp phases.
- Added deterministic weight-trend interpretation for cut, gain, maintenance, and recomp phases.
- Extended the engine context ProgramPhase contract with phase label and expected energy/weight direction fields.
- Updated adaptive analysis to use the active ProgramPhase as the analysis intent when it differs from the active target goal.
- Updated Insights adaptive/outlook wording so actual average intake versus TDEE is interpreted against the active ProgramPhase.
- Kept phase guidance concise and evidence-based; it does not repeat dates or create noisy text.
- Added tests for cut, gain, maintenance, recomp, active phase overrides, phase switches, phase energy interpretation, and Insights phase-aware wording.

## Intentional non-changes

- No new Firestore schema or rules changes.
- No new ProgramPhase fields.
- No UI layout or CSS changes.
- No Projection scenario UI changes.
- No recommendation candidate model changes beyond using the phase-aware adaptive evidence already returned by the engine.
- No assumption that historical days had a phase unless persisted ProgramPhase context exists.
- No phase-aware coaching cadence or long-term memory; that remains a later phase.

## Architecture notes

ProgramPhase interpretation lives in:

```text
src/core/engine/programPhase/phaseInterpretation.js
```

This keeps phase rules out of screen folders and out of generic UI presentation. Screens receive the same card/output shapes as before.

The active phase is used only when the engine context says there is an active ProgramPhase. If no active phase exists, the brain falls back to the active target goal as before.

## Validation performed

```text
npm ci --no-audit --prefer-offline
npm run lint
npm run test -- src/core/engine/programPhase/phaseInterpretation.test.js src/core/engine/programPhase/programPhase.test.js src/core/engine/context/engineContext.test.js src/core/engine/adaptive/adaptive.test.js src/core/engine/surfaceAnalysis.test.js src/core/engine/index.test.js src/core/engine/presentation/presentation.test.js src/features/projection/lib/projectionGuidance.test.js
npm run build
npm run readiness:style-ownership
```

Targeted tests passed: 8 files / 80 tests.

## Next phase gate

The next phase should be PI-6: Long-term coaching readiness. Do not start PI-6 until this PI-5 package is approved.
