# Product Intelligence post-PI6 verified audit

Status: completed after PI-6 long-term coaching readiness.
Scope: brain/product-intelligence implementation from PI-1 through PI-6, plus repository cleanup checks for generated artifacts, duplicate files, unused engine modules, obvious dead code markers, and validation readiness.

## Source of truth

This audit used the latest PI-6 full repository package as the working source. No older implementation was restored or used as an override.

## Verified brain phase status

| Phase | Verified status | Notes |
| --- | --- | --- |
| PI-1 brain context contract | Complete | `dailyContext` owns shared range/day context. `engineContext` exposes top-level `context.range`, `context.target`, and `context.programPhase`. |
| PI-2 recommendation dedupe and selection | Complete | Shared candidate selector exists in `recommendations/recommendationCandidates.js` and is used by Today, Insights, and adaptive recommendation packaging. |
| PI-3 Insights wording and date-range awareness | Complete after correction | Insights wording is range-aware without repeating date labels in every finding. Wording quality normalization protects sentence-case starts. |
| PI-4 cross-screen consistency layer | Complete | Shared surface presentation boundary exists in `presentation/surfacePresentation.js`, with Today, Insights, Projection, and History roles. |
| PI-5 ProgramPhase-aware guidance | Complete | Active ProgramPhase now affects deterministic phase interpretation for adaptive and Insights outlook logic. No unsupported historical phase assumptions are made. |
| PI-6 long-term coaching readiness | Complete | `coaching/coachingReadiness.js` exposes structured readiness, cadence, recurring issue, improvement, plateau, transition, data-readiness, and persistence-readiness facts. |

## Current brain architecture map

### Engine orchestration

`src/core/engine/index.js` remains the orchestration boundary. It normalizes profile/target input, computes physiology, targets, behavior, ProgramPhase state, progress, adaptive analysis, recommendations, presentation, and coaching readiness.

The engine now returns a stable additive product-intelligence contract:

- `context`
- `behavior.rangeContext`
- `programPhase`
- `adaptive`
- `recommendations`
- `presentation`
- `coachingReadiness`

### Shared context ownership

- `dailyContext/dailyContext.js` owns per-day target/TDEE resolution and range context.
- `context/engineContext.js` owns the top-level brain context contract.
- Behavior and Insights consume shared range/day context rather than rebuilding incompatible range assumptions.

### Recommendation ownership

- `recommendations/recommendationCandidates.js` owns candidate normalization, dedupe, conflict handling, deterministic ordering, screen eligibility, and selected payload unwrapping.
- Today and Insights use the shared selector while preserving existing UI payload shapes.

### Wording ownership

- `surfaceAnalysisModules/insightsWording.js` owns Insights evidence/coverage wording helpers and sentence normalization.
- Date/range awareness is expressed in header/summary context and confidence evidence, not repeated at the start of every finding.

### Surface ownership

- `presentation/surfacePresentation.js` owns the shared screen-role boundary.
- Surface roles are explicit: Today is immediate action, Insights is range analysis, Projection is scenario planning, History is evidence review.

### ProgramPhase ownership

- `programPhase/programPhase.js` resolves ProgramPhase state.
- `programPhase/phaseInterpretation.js` interprets active phase expectations for energy balance and weight trend.
- ProgramPhase interpretation remains deterministic and does not invent historical phase context when persisted evidence is unavailable.

### Coaching readiness ownership

- `coaching/coachingReadiness.js` owns long-term coaching readiness checks.
- It intentionally does not persist coaching memory or add UI. Persistence/schema work remains gated behind a future design.

## Cleanup audit results

### Duplicate file scan

A content-hash scan of `src/core/engine/**` and `docs/brain/**` found no duplicate files.

### Dead engine module scan

A Babel import/export graph over `src/**` found no unreferenced non-test modules under `src/core/engine/**` after accounting for public engine entry points and barrel exports.

### Dead code marker scan

A search across the touched brain/surface areas found no `TODO`, `FIXME`, `debugger`, or `console.*` markers.

### Generated artifact cleanup

`npm run build` creates `dist/`, which is expected. `dist/` was removed from the working tree after validation so the source package remains clean. `node ./scripts/check-generated-artifacts.mjs` passes after cleanup.

### Duplicated recommendation/analysis systems

The audit found no active duplicate selector competing with `recommendationCandidates.js` for Today/Insights selection. There are still intentionally separate domain responsibilities:

- Behavior computes behavior metrics and some highlight card evidence.
- Surface analysis converts evidence into screen-ready cards.
- Candidate selection ranks and dedupes recommendation-like outputs.
- Presentation wraps screen-specific roles without changing UI payloads.

These are not dead code or duplicate files; they are distinct layers.

## Remaining known maintainability risks

These are not cleanup blockers, but they remain valid future hardening targets:

1. `src/core/engine/behavior/behavior.js` is still large and mixes metrics, highlights, and helper logic. It is covered by tests, but future edits should split it carefully by behavior subdomain.
2. `src/core/engine/projection/projectionCore.js` remains large. The facade split is done, but the core solver/report/chart logic is still concentrated.
3. Some engine helper files are broad shared utility owners, especially `surfaceAnalysisModules/shared.js`; they are active and imported, but should not keep growing indefinitely.
4. `coachingReadiness` is an engine-only contract. Future UI or persistence work must not assume saved coaching memory exists until a schema/rules phase is designed.
5. The full Vitest suite still exceeds the current tool timeout in this environment. Targeted affected tests, lint, build, and artifact checks pass.

## Validation run

Passed:

```bash
npm ci --no-audit --prefer-offline
npm run lint
npm run test -- src/core/engine/coaching/coachingReadiness.test.js src/core/engine/programPhase/phaseInterpretation.test.js src/core/engine/programPhase/programPhase.test.js src/core/engine/context/engineContext.test.js src/core/engine/adaptive/adaptive.test.js src/core/engine/surfaceAnalysis.test.js src/core/engine/index.test.js src/core/engine/contracts.test.js src/core/engine/presentation/presentation.test.js src/core/engine/presentation/surfacePresentation.test.js src/core/engine/recommendations/recommendationCandidates.test.js src/core/engine/recommendations/recommendations.test.js src/core/engine/dailyContext/dailyContext.test.js src/core/engine/behavior/behavior.test.js src/core/engine/surfaceAnalysisModules/insightsWording.test.js src/stores/coreEngine.selectors.test.js src/features/history/lib/historyViewModel.test.js src/features/projection/lib/projectionGuidance.test.js src/features/insights/components/InsightsSmartSection.test.jsx
npm run build
npm run readiness:style-ownership
node ./scripts/check-generated-artifacts.mjs
```

Targeted tests passed:

- 19 test files
- 139 tests

Build passed:

- Vite production build passed.
- SEO prerender passed.
- SEO validation passed.

Style ownership inventory remains informational:

- Files with JS-owned styling: 58
- Inline style props: 77
- Static style objects/maps: 57
- Inline style tags: 1

## Final audit recommendation

The PI-1 through PI-6 brain ladder is now verified and clean enough to treat as the current source of truth. No dead engine modules, duplicate brain files, generated build artifacts, or obvious debug leftovers were found in the audited scope.

The safest next roadmap item should not be another silent brain phase. Recommended next step: choose one focused product area based on priority, such as behavior module modularization, projection core modularization, or a UI review of the new brain outputs after real app usage.
