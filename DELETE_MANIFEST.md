# Deleted files

The following files were removed after repository-wide import/search verification confirmed they had no consumers:

- `src/features/dashboard/components/hero/CaloriesHeroCard.jsx`
- `src/components/ui/EntrySectionCard.jsx`

The following dead global CSS selectors were removed after repository-wide class usage verification confirmed they had no consumers:

- `.fm-entry-section-shell`
- `.fm-entry-section-eyebrow`
- `.fm-entry-section-card`
- `.fm-entry-section-card--disabled`
- `.fm-entry-section-divider`
- `.fm-entry-section-body`
- `.fm-entry-section-body--spacious`
- `.fm-entry-section-title-wrap`

## Redesign documentation consolidation — 2026-05-22

The following historical redesign documents were removed from `docs/redesign` after the user requested that the folder keep only active screen-redesign planning/status/audit documentation:

- `docs/redesign/burned-calorie-estimator.md`
- `docs/redesign/food-icons.md`
- `docs/redesign/redesign-execution-prompt.md`
- `docs/redesign/repo-implementation-audit-2026-05-07.md`
- `docs/redesign/requirements.md`

Active redesign documents after consolidation:

- `docs/redesign/implementation-plan.md`
- `docs/redesign/redesign-standards.md`
- `docs/redesign/status.md`
- `docs/redesign/completed-screens-shared-ui-audit.md`

Search/verification notes:

- `grep -R "docs/redesign/<filename>" -n . --exclude-dir=node_modules --exclude-dir=.git` found no active imports or runtime references to the removed markdown files.
- The removed files were documentation-only and were not referenced by package scripts, source code, tests, Firebase config, or build tooling.
- Active design status, standards, and completed-screen shared UI audit information are now consolidated into the active documents listed above.

## Redesign audit correction — 2026-05-22

Removed the incorrectly broad audit file:

- `docs/redesign/screen-redesign-shared-ui-audit.md`

Reason:

- It treated History, Insights, Profile, and Projection as part of the completed redesign audit even though the only completed/current redesigned scope is Onboarding, Today, Quick Log, Meals, More menu, and shared composers/food/macro UI.

Replacement:

- `docs/redesign/completed-screens-shared-ui-audit.md`

The replacement audit is based on `docs/redesign/implementation-plan.md` and `docs/redesign/redesign-standards.md`, and explicitly excludes History, Insights, Profile, Projection, public pages, and utility screens until their redesign phases begin.

## Redesign mobile/icon registry standards update — 2026-05-22

No files were deleted in this pass. The active redesign docs were updated to prioritize mobile readiness as the first completed-screen audit gate and to record `src/components/ui/appIcons.js` as the completed-scope icon registry.

## History redesign cleanup — 2026-05-22

The following unused history-specific global CSS selectors were removed from `src/styles/globals.css` after History moved to shared controls and module-owned layout:

- `.history-filter-chip`
- `.history-sort-button`

Search/verification notes:

- `grep -R "history-filter-chip\|history-sort-button" -n src` only found the deleted global CSS block.
- Range controls now use shared `DateRangeControls` styling and Results sorting uses the shared `LogSectionCard` header action pattern.
