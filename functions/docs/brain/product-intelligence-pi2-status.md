# Product Intelligence PI-2 status

## Scope

PI-2 centralizes deterministic recommendation candidate selection without changing the approved UI, persistence schema, ProgramPhase coaching semantics, or screen layout.

This phase builds on the completed PI-1 brain context contract. PI-2 does not rewrite all coaching logic. It introduces one shared candidate model and selection utility, then migrates the current engine-owned recommendation paths that were doing local dedupe/ranking into that shared selector.

## Implemented

- Added `src/core/engine/recommendations/recommendationCandidates.js` as the shared deterministic candidate selector.
- Added a normalized recommendation candidate contract with:
  - `id`
  - `dedupeKey`
  - `category`
  - `severity`
  - `priorityScore`
  - `confidence`
  - `evidence`
  - `tone`
  - `screenEligibility`
  - `conflictsWith`
  - `wordingKey`
  - `source`
  - `payload`
- Added deterministic selection behavior for:
  - screen eligibility
  - minimum priority filtering
  - semantic dedupe by `dedupeKey`
  - priority/severity/confidence ordering
  - conflict suppression
  - max item limits
- Updated `computeRecommendations` to package adaptive recommendations through selected candidates while preserving the existing `primary` and `suggestedAdjustment` contract.
- Updated Today surface detail-line selection to use the shared recommendation candidate selector instead of local category pruning.
- Updated Insights smart-card ranking to use the shared recommendation candidate selector for dedupe, priority ordering, screen eligibility, and max item limits.
- Preserved existing presentation payloads so screen components do not need UI changes.
- Added tests for candidate normalization, semantic dedupe, conflict suppression, screen filtering, max limits, and payload unwrapping.

## Completed PI-2 contract areas

| Contract area | Status |
| --- | --- |
| Candidate model | Complete for current deterministic brain needs. |
| Dedupe by meaning | Complete through `dedupeKey`. |
| Conflict suppression | Complete through `conflictsWith` with deterministic priority ordering. |
| Screen eligibility | Complete through `screenEligibility` filtering. |
| Selection limits | Complete through shared `maxItems`. |
| Backward compatibility | Preserved through payload unwrapping and existing `primary` recommendation fields. |
| UI compatibility | No UI layout, styling, or component changes. |

## Intentionally not changed

- No ProgramPhase-aware coaching interpretation yet. That belongs to PI-5.
- No Insights wording-template rewrite yet. That belongs to PI-3.
- No cross-screen presentation model redesign yet. That belongs to PI-4.
- No persistence, Firestore rules, or schema changes.
- No broad behavior/projection refactor.

## Validation

Passed validation for this phase:

- `npm ci --no-audit --prefer-offline`
- `npm run lint`
- `npm run test -- src/core/engine/recommendations/recommendationCandidates.test.js src/core/engine/recommendations/recommendations.test.js src/core/engine/surfaceAnalysis.test.js src/core/engine/behavior/behavior.test.js src/core/engine/index.test.js`
- `npm run build`
- `npm run readiness:style-ownership`

## Next phase gate

PI-2 is complete enough to move to PI-3 after review.

PI-3 should focus on Insights wording and date-range awareness. It should consume the PI-1 range context and PI-2 selected candidate evidence instead of creating a new parallel wording or ranking system.
