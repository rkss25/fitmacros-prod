# Product Intelligence PI-4 status

## Phase

PI-4 - Cross-screen consistency layer.

## Goal

PI-4 creates a shared surface presentation boundary for Today, Insights, Projection, and History. The goal is to make each screen consume a clear brain-owned surface contract instead of calling separate analysis helpers directly from screen feature folders.

This phase does not redesign UI. It preserves the existing payload shapes that the screens already render.

## Completed PI-4 contract areas

### Shared surface roles

Added `ENGINE_SURFACE_ROLES` in `src/core/engine/presentation/surfacePresentation.js`.

The roles explicitly define each screen's product responsibility:

- Today: immediate action.
- Insights: range analysis.
- Projection: scenario planning.
- History: evidence review.

This keeps future Product Intelligence work from mixing Today-style action guidance, Insights-style range conclusions, Projection-style hypothetical scenarios, and History-style logged evidence.

### Shared surface presentation builders

Added shared builders:

- `buildTodaySurfacePresentation`
- `buildInsightsSurfacePresentation`
- `buildHistorySurfacePresentation`
- `buildProjectionSurfacePresentation`
- `buildEngineSurfacePresentation`

These builders wrap the existing deterministic engine logic and return stable surface models with:

- `surface`
- `role`
- `intent`
- `owns`
- `context`
- `source`
- existing screen payload aliases such as `guidanceCards`, `smartCards`, `insights`, and `engineOutput`

### Screen wrapper migration

Updated feature-level wrappers so repeated screens go through the shared surface boundary:

- Today guidance now uses `buildTodaySurfacePresentation`.
- Insights smart cards now use `buildInsightsSurfacePresentation`.
- History insights now use `buildHistorySurfacePresentation`.
- Projection guidance output is wrapped through `buildProjectionSurfacePresentation` without changing the returned engine output.

## Intentionally unchanged

- No UI layout, CSS, typography, chart, or component changes.
- No ProgramPhase-aware coaching semantics. That belongs to PI-5.
- No persisted data, Firestore rules, or schema changes.
- No recommendation wording rewrite. PI-3 already completed that layer.
- No Projection math refactor.
- No History adjustment workflow changes.

## Validation

Passed:

```bash
npm ci --no-audit --prefer-offline
npm run lint
npm run test -- src/core/engine/presentation/surfacePresentation.test.js src/core/engine/presentation/presentation.test.js src/core/engine/recommendations/recommendationCandidates.test.js src/core/engine/recommendations/recommendations.test.js src/core/engine/surfaceAnalysis.test.js src/core/engine/behavior/behavior.test.js src/core/engine/index.test.js src/core/engine/contracts.test.js src/core/engine/context/engineContext.test.js src/stores/coreEngine.selectors.test.js src/features/history/lib/historyViewModel.test.js src/features/projection/lib/projectionGuidance.test.js src/features/insights/components/InsightsSmartSection.test.jsx
npm run build
npm run readiness:style-ownership
```

Targeted tests passed: 13 files / 104 tests.

Build passed, including SEO prerender and SEO validation.

Style ownership inventory remained informational only.

## Next phase gate

PI-4 is complete enough to move to PI-5 after review.

PI-5 should use the existing ProgramPhase context to interpret guidance differently for cut, maintenance, gain, and recomp. It should not add phase-aware behavior inside UI components. The change should remain in the engine and use the existing PI-1 context, PI-2 candidate selection, PI-3 wording discipline, and PI-4 surface presentation boundary.

## Post-PI-4 wording quality fix

After PI-4 review, the Insights analysis showed a copy-quality issue where one generated finding could begin with a lowercase macro name, for example `protein is...` at the start of a sentence.

Fixed in the Insights brain layer by:

- normalizing sentence starts in shared Insights wording helpers;
- making macro synthesis wording sentence-cased at the source;
- normalizing selected Insights card descriptions before they are returned from the shared candidate selector;
- adding tests so Insights finding descriptions do not begin with lowercase sentence starts.

This is a wording-quality correction only. It does not change UI layout, CSS, screen routing, Firebase, persistence, ProgramPhase semantics, or the PI-4 surface presentation contract.
