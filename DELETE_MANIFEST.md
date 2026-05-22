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

The following historical redesign documents were removed from `docs/redesign` after the user requested that the folder keep only active screen-redesign status/audit documentation:

- `docs/redesign/burned-calorie-estimator.md`
- `docs/redesign/food-icons.md`
- `docs/redesign/implementation-plan.md`
- `docs/redesign/redesign-execution-prompt.md`
- `docs/redesign/repo-implementation-audit-2026-05-07.md`
- `docs/redesign/requirements.md`

Replacement active documents:

- `docs/redesign/status.md`
- `docs/redesign/screen-redesign-shared-ui-audit.md`

Search/verification notes:

- `grep -R "docs/redesign/<filename>" -n . --exclude-dir=node_modules --exclude-dir=.git` found no active imports or runtime references to the removed markdown files.
- The removed files were documentation-only and were not referenced by package scripts, source code, tests, Firebase config, or build tooling.
- Active design status and shared UI audit information was consolidated into the replacement documents listed above.
