# Product Intelligence PI-3 status

## Scope

PI-3 completes the Insights wording and date-range awareness phase. It builds on the completed PI-1 brain context contract and PI-2 recommendation candidate selector. This phase keeps the existing Insights UI and presentation payload shape intact while making the wording more explicitly grounded in the selected range, logged-day count, missing-day count, and confidence level.

## Implemented

- Added `src/core/engine/surfaceAnalysisModules/insightsWording.js` as the shared wording helper for Insights range evidence.
- Added a normalized Insights wording context with:
  - exact range label
  - logged days
  - total analyzed days
  - skipped/missing days
  - coverage percent
  - confidence label
  - concise evidence sentence
  - confidence-aware evidence sentence
  - header prefix
  - low-confidence/cautious-language flags
- Updated Insights smart-analysis cards to use the wording context rather than hand-writing separate range/count phrasing in each branch.
- Updated the Insights summary header to include the exact analyzed range and missing-day context.
- Updated calorie, trust, macro, protein, recurring-pattern, logging-consistency, and adaptive outlook descriptions to include range evidence where useful.
- Low-coverage ranges now explicitly use cautious confidence wording rather than sounding overly certain.
- Removed older generic phrasing such as “last period” from the touched Insights wording path.
- Added tests for wording helper output, exact range-aware headers, complete-range wording, low-coverage confidence wording, and existing Insights smart-section rendering.

## Completed PI-3 contract areas

| Contract area | Status |
| --- | --- |
| Exact range awareness | Complete for Insights smart-analysis cards and summary header. |
| Logged-day count awareness | Complete through the shared wording context. |
| Missing/skipped-day awareness | Complete through the shared wording context and header/details. |
| Confidence-aware wording | Complete for Insights smart-analysis descriptions. |
| Low-coverage caution | Complete through cautious wording flags and tests. |
| Presentation compatibility | Existing card payload shape preserved; no UI component changes. |
| Recommendation selection compatibility | Existing PI-2 candidate selector still owns ranking/dedupe. |

## Intentionally not changed

- No ProgramPhase-aware coaching interpretation. That belongs to PI-5.
- No cross-screen presentation model redesign. That belongs to PI-4.
- No Projection wording rewrite.
- No Today wording rewrite except preserving compatibility with shared candidate selection.
- No UI layout, CSS, typography, Firebase rules, persistence, or schema changes.
- No broad behavior/projection refactor.

## Validation

Passed validation for this phase:

- `npm ci --no-audit --prefer-offline`
- `npm run lint`
- `npm run test -- src/core/engine/surfaceAnalysisModules/insightsWording.test.js src/core/engine/recommendations/recommendationCandidates.test.js src/core/engine/recommendations/recommendations.test.js src/core/engine/surfaceAnalysis.test.js src/core/engine/behavior/behavior.test.js src/core/engine/index.test.js src/core/engine/contracts.test.js src/core/engine/context/engineContext.test.js src/stores/coreEngine.selectors.test.js src/features/insights/components/InsightsSmartSection.test.jsx`
- `npm run build`
- `npm run readiness:style-ownership`

## Next phase gate

PI-3 is complete enough to move to PI-4 after review.

PI-4 should focus on cross-screen consistency. It should verify Today, Insights, Projection, and History consume shared brain/context/presentation contracts without introducing duplicate business calculations in screen folders.

## PI-3 wording correction

After visual review, PI-3 was tightened so Insights does not repeat the analyzed date label or coverage sentence in every finding. The header remains range-aware through logged-day and missing-day counts, while detail cards focus on the actual finding. Date labels are intentionally not repeated inside each detail row because the selected range is already visible in the Insights controls/header.

This preserves the real PI-3 goal: avoid vague wording such as “within the range” when only one or two days are actually logged, without making the UI noisy by restating the date on every recommendation.
