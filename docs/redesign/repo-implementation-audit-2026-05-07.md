# fitmacros Repo + Redesign Implementation Audit — 2026-05-07

## Scope

This audit verifies the latest uploaded repository against the active `docs/redesign` direction before moving from Today finalization into Quick Log redesign.

This audit is based on the actual code in the uploaded repository, not prior assumptions.

## Current validation baseline from user environment

The latest user-provided validation output shows:

- `npm run test` passed: 85 test files, 414 tests.
- `npm run lint` completed without reported lint errors.
- `npm ci` completed and reported 2 npm audit vulnerabilities, 1 moderate and 1 critical.
- `npm run build` completed successfully, including SEO generation, public-page prerendering, and SEO validation.
- `npm run dev` started successfully.

## Redesign alignment status

### Today hero and Recharts rings

Status: aligned.

Verified implementation:

- `src/features/dashboard/components/TodaySummaryHeroCard.jsx` imports Recharts primitives and keeps the Today calorie and macro rings on Recharts.
- The hero uses a fixed neutral background track and separate progress/completed/overage layers.
- The grey track is a full static background ring and is not used as a rounded/resized remainder segment.
- Over-target calories/macros use a completed base ring plus a distinct overage overlay ring.
- The overage ring uses the shared dashboard overage color family from `src/features/dashboard/lib/chartTheme.js` and `src/styles/tokens.css`.
- The calorie center value remains neutral in over-state, while the `kcal over` label uses the overage text token.

### Today hero date treatment

Status: corrected in this package.

Verified issue before correction:

- The calendar icon had already been removed.
- The date included the year.
- The text still rendered as `Today, {dateLabel}` and the ARIA label still included `Today,`.

Correction made:

- The hero date now renders as date-only text, for example `May 7, 2026`.
- The date row ARIA label now uses the date label only.

### Burned calorie estimator

Status: aligned.

Verified implementation:

- `buildEngineDashboardBurnEstimate` lives in `src/core/engine/presentation/presentation.js`.
- The Today UI does not implement BMR, TDEE, TEF, sleep/wake, or activity-curve logic.
- `src/features/dashboard/lib/dashboardViewModel.js` consumes `burnEstimate.estimatedBurnedCalories` and passes the prepared value to the hero.
- The estimator returns decomposition fields for resting, activity, and TEF burn estimates.
- `buildEngineDashboardMacroSummary` is present again, preserving the public engine contract used by dashboard consumers.

### Today guidance collapsed behavior

Status: aligned by existing implementation and tests.

Verified test coverage:

- Guidance collapsed state keeps metadata/title visible and keeps detail copy inside expanded view.
- The item counter and status pill behavior are covered by `src/features/dashboard/DashboardScreen.test.jsx`.

### Meal-category logged foods

Status: aligned.

Verified implementation:

- Today logged foods are grouped by meal category.
- Meal categories remain in a single vertical stack.
- Food rows use scoped add/remove motion wrappers.
- No visible global logged-food heading/count was restored.

### Authenticated typography and visual ownership

Status: mostly aligned; continue incremental migration.

Verified implementation:

- The repository has authenticated typography tokens in `src/styles/tokens.css`.
- Today and Onboarding are already documented as the authenticated foundation.
- The style ownership inventory still reports JS-owned styling across multiple areas. This is expected inventory, not a failing check.

Do not attempt a broad styling migration before Quick Log. Use the inventory to guide future screen-by-screen work.

## Repo cleanup status

### Safe cleanup performed in this package

- Removed `dist/` from the repository working tree because it is generated Vite build output and is explicitly rejected by `scripts/check-generated-artifacts.mjs`.

### Cleanup candidates reviewed but not deleted

- `src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`
- `src/features/dashboard/components/hero/DashboardHeroCards.module.css`
- `src/features/dashboard/components/hero/heroCardPrimitives.js`

Decision: do not delete.

Reason:

- The hero trend cards are imported by `src/features/insights/components/InsightsTrendsSection.jsx`.
- The shared hero primitives are used by those trend cards.
- Deleting these files would break Insights.

## Architectural inconsistencies observed

### Generated build output in uploaded repo

The uploaded repo contained `dist/`, even though `.gitignore` contains `dist/` and `scripts/check-generated-artifacts.mjs` rejects it.

Decision: remove `dist/` from delivered source ZIP.

### Npm audit vulnerabilities

The user-provided `npm ci` output reports 2 vulnerabilities: 1 moderate and 1 critical.

Decision: do not run `npm audit fix` in this package.

Reason:

- Dependency remediation may update dependency versions and should be handled as a dedicated dependency/security task.
- This audit package is focused on Today finalization and safe repo cleanup.

## Quick Log readiness notes

Quick Log should be the next redesign target after this package.

Before changing Quick Log:

1. Verify current Quick Log files and tests.
2. Preserve all logging behavior.
3. Use shared app typography, shared form/button/icon primitives, and existing tokens.
4. Avoid moving logging/domain behavior into UI.
5. Keep the package small and reviewable.

## Final audit conclusion

The current implementation is broadly aligned with `docs/redesign` after the date-label correction and generated-artifact cleanup.

The remaining known non-blocking work is:

- incremental JS-owned style migration during future screen work,
- npm audit vulnerability review as a separate dependency task,
- Quick Log redesign as the next focused screen package.
