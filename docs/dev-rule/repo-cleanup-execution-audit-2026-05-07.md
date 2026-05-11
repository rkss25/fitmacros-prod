# Repo Cleanup Execution Audit — 2026-05-07

## Scope

Executed according to `docs/dev-rule/repo-cleanup-prompt.md` as a safe cleanup pass before moving to Quick Log redesign.

This cleanup is intentionally small. It does not redesign UI and does not change app behavior.

## Areas inspected

- Root generated artifacts and `.gitignore`.
- `scripts/check-generated-artifacts.mjs` rules.
- Dashboard/Today component references.
- Dashboard hero legacy/trend component references.
- Redesign documentation alignment.
- User-provided validation output.

## Confirmed safe cleanup

### `dist/`

Decision: remove from delivered source package.

Why safe:

- `dist/` is Vite production build output.
- `.gitignore` already includes `dist/`.
- `scripts/check-generated-artifacts.mjs` explicitly rejects `dist/` in the repository working tree.
- `npm run build` regenerates `dist/` when needed.

Checks performed:

- inspected `.gitignore`
- ran `node ./scripts/check-generated-artifacts.mjs`
- verified the script failed only because `dist/` existed

Risk level: low.

## Files reviewed but not deleted

### `src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`

Decision: keep.

Why:

- Imported by `src/features/insights/components/InsightsTrendsSection.jsx`.

### `src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`

Decision: keep.

Why:

- Imported by `src/features/insights/components/InsightsTrendsSection.jsx`.

### `src/features/dashboard/components/hero/DashboardHeroCards.module.css`

Decision: keep.

Why:

- Used by the Insights trend hero cards.

### `src/features/dashboard/components/hero/heroCardPrimitives.js`

Decision: keep.

Why:

- Used by `CalorieHistoryHeroCard.jsx` and `MacroTrendHeroCard.jsx`.

## Informational checks

### Style ownership inventory

`node ./scripts/check-style-ownership.mjs` ran as an informational inventory and reported JS-owned styling still exists across the app.

Decision: do not clean broadly now.

Reason:

- This is not a failing check.
- Moving styling ownership should happen screen-by-screen during redesign, starting with Quick Log next.

### Typography checks

The typography guardrail and contrast scripts passed in the local audit workspace.

## Cleanup result

The only generated artifact cleanup performed is removal of `dist/` from the delivered repository package.

No business logic, Firebase logic, auth logic, onboarding logic, billing, ads, analytics, macro calculations, guidance logic, or food logging behavior was changed.
