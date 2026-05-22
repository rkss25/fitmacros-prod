# fitmacros unified screen redesign implementation plan

_Last updated: 2026-05-22_

## Purpose

This document is the active implementation plan for the fitmacros authenticated app redesign.

The redesign is not only a visual refresh. Its main goal is to make the app easier to maintain, safer to change, and stronger on mobile by moving repeated UI decisions into shared components, shared primitives, and centralized CSS tokens.

The recent macro split mismatch between the composer and food details is the exact class of issue this plan is meant to prevent. If two surfaces are intended to look or behave the same, visual similarity is not enough. They must share the same component, helper, token, or documented primitive.

## Non-negotiable implementation rules

1. Always inspect the actual uploaded repo before changing code or docs.
2. Preserve approved behavior unless the user explicitly asks for removal or rollback.
3. Prefer shared tokens, shared components, shared primitives, and shared layout shells before screen CSS.
4. Screen CSS may own local layout/composition only.
5. Do not mix unrelated screens, business logic, Firebase, auth, billing, ads, analytics, or macro calculation changes into visual redesign packages.
6. Do not create temporary screen-owned theme systems.
7. Keep changes small enough to review unless the user explicitly approves a broader token/audit pass.
8. Provide ZIP delivery with full updated files only and a full repo ZIP.
9. Run validation or clearly report what could not be run.

## Design ownership model

```text
tokens.css
  owns theme, accent, macro, semantic, surface, typography, spacing, radius, and motion roles

shared layout components
  own app shell, top/bottom nav, page frame, modal/sheet shells, safe-area behavior, and viewport containment

shared UI primitives
  own reusable controls such as buttons, icon buttons, search fields, tabs, cards, loaders, toasts, mini stats, action menus, and scroll indicators

feature shared components
  own reusable product-specific patterns such as food rows, food details, meal composers, macro split previews, food icon controls, and log section cards

screen components and CSS modules
  own data composition, local section ordering, responsive layout, and screen-specific copy only
```

## Current completed redesign scope

The following areas are the only completed/currently redesigned scope for shared-UI audit purposes:

- Onboarding
- Today
- Quick Log
- Meals
- More menu
- History
- Shared composers and shared food/macro UI used by the completed screens

## Explicitly not completed yet

The following screens must not be treated as completed redesigns and must not be audited as completed until their redesign phase starts:

- Insights
- Profile
- Projection simulator

These screens may already consume some shared components because they share app infrastructure, but that does not make them redesigned or complete.

## Phase 0 — Foundation and standards

### Status

Complete enough to support completed screen work; continue tightening as gaps are discovered.

### Goal

Establish shared design ownership before new screen redesign work expands.

### Required outcome

- Theme, accent, macro, semantic, surface, and text colors are token-owned.
- Shared component styling is preferred over screen styling.
- Mobile behavior standards are documented and enforced in shared shells.
- Completed-scope icons are routed through `src/components/ui/appIcons.js` so icon identity is auditable and dedupable.
- Documentation clearly separates active redesign status from old handoff notes.

## Phase 1 — Shared authenticated shell and primitives

### Status

Mostly complete for current completed scope.

### Goal

Keep app shell, navigation, shared buttons, shared cards, search controls, scroll indicators, composer shells, food rows, and macro displays reusable.

### Required outcome

Screens compose with shared primitives instead of recreating card, button, row, modal, input, and icon treatments locally.

### Guardrails

- Do not add per-screen composer sizing or drag behavior.
- Do not create screen-specific scroll indicators.
- Do not duplicate food row or macro split markup.
- Do not create local accent/macro color systems.

## Phase 2 — Today redesign

### Status

Completed for current approved Today scope; polish/refactor only unless the user opens a wider Today redesign.

### Goal

Keep Today visually modern while preserving logging, dashboard, and engine behavior.

### Current shared ownership

- `LogSectionCard` owns meal section shell treatment.
- `FoodEntryRow` owns logged food row presentation.
- `AsyncIconActionButton` owns delete action feedback.
- `AnalysisStateChip` owns guidance status tone mapping.
- macro and calorie colors come from tokens.

### Known local ownership to monitor

- Today hero ring/metric composition remains Today-local.
- Today guidance card remains Today-local.
- Dashboard chart/hero primitives should not be promoted globally until another completed screen needs the same pattern.

### Guardrails

- Do not change dashboard calculations, food logging, burned-calorie engine logic, or meal grouping while doing visual work.
- Do not reintroduce desktop two-column meal logs, visible Today sort controls, global hide controls, or duplicated row category metadata without explicit approval.

## Phase 3 — Quick Log redesign

### Status

Completed for current approved scope; polish/refactor only.

### Goal

Preserve fast logging while sharing food rows, section cards, search/filter UI, composer behavior, action feedback, favorites, and curated/template list presentation.

### Current shared ownership

- `SearchFilterQuickAddHeader` and `SearchField` own search/filter structure.
- `LogSectionCard` owns section shell treatment.
- `FoodEntryRow` owns row layout and food details entry point.
- `AsyncIconActionButton` owns add/log feedback.
- `QuickAddComposer` uses shared `BottomComposer` and `MealComposerForm`.

### Guardrails

- Do not change logging logic during visual work.
- Do not fork food row layout or add local search input styling.
- Keep mobile input usability and no-zoom behavior intact.

## Phase 4 — Meals redesign

### Status

Completed for current approved Meals/Template Library scope; polish/refactor only.

### Goal

Unify reusable food/template UI and keep recurring/auto-log controls maintainable.

### Current shared ownership

- `SearchFilterQuickAddHeader` owns search/filter structure.
- `TemplateLibrarySection` composes shared `LogSectionCard` and `FoodEntryRow`.
- `BottomComposer`, `MealComposerForm`, `FoodIconPickerField`, and `MacroSplitPreview` own create/edit composer behavior.
- `ActionMenu` owns template row overflow menu behavior.
- `MiniStatCard` owns overview metric card structure.

### Known local ownership to monitor

- `RecurringTemplateSettingsCard` still owns local settings card, segmented mode buttons, and field row styles.
- Meals overview neutral utility icon treatment currently uses CSS variables on `MiniStatCard`; promote a named shared variant only if the same treatment repeats elsewhere.

### Guardrails

- Do not change template persistence, auto-log business logic, macro calculations, or food icon registry behavior during visual cleanup.
- Do not create screen-specific composer form forks.

## Phase 5 — More menu redesign

### Status

Completed for current approved overlay scope; polish/refactor only.

### Goal

Keep More as a lightweight navigation/settings overlay that is mobile-ready, current-screen-aware, and not a full page.

### Current shared ownership

- More overlay is shell-mounted and controlled through `uiStore`.
- Theme and accent preferences are centralized through UI store and `data-theme` / `data-accent` tokens.
- Profile greeting uses `profile.preferredName` first.
- Scroll hint uses shared `ScrollDownIndicator`.

### Known local ownership to monitor

- More menu row styling is currently local to the overlay. This is acceptable until Profile/settings screens are redesigned. If Profile/settings need the same menu-row pattern, extract a shared settings/action-list primitive then.

### Guardrails

- Do not turn More back into a page.
- Do not anchor the overlay under the menu icon on larger viewports.
- Do not make theme/accent styling screen-specific.

## Phase 6 — Onboarding redesign

### Status

Completed for current approved onboarding flow; polish/refactor only.

### Goal

Keep onboarding visually strong and mobile-first while using shared buttons, icon buttons, choice cards, scroll hints, and centralized tokens.

### Current shared ownership

- `OnboardingLayout` owns fixed top/progress and bottom action rail behavior for the onboarding flow.
- `ChoiceCard` is used for icon-based choices.
- `Button`, `IconButton`, and `ScrollDownIndicator` are shared.
- icon colors and macro colors are token-driven.

### Known local ownership to monitor

- `DateSelectField` and `PrecisionSlider` are custom onboarding controls. They may remain onboarding-local until reused elsewhere.
- Onboarding has its own question/frame typography structure. This is acceptable inside onboarding, but new authenticated screens should not copy it directly.

### Guardrails

- Do not move onboarding physiological calculations into UI.
- Do not change recommendation logic during visual work.
- Keep mobile gesture behavior stable for date and ruler controls.

## Phase 7 — History redesign

### Status

Initial redesign pass complete; user visual review pending.

### Goal

Bring History into the shared redesign system without changing history loading, range filtering, sorting, adjustment, delete, or premium-gating behavior.

### Current shared ownership

- `DateRangeControls` owns range tabs/custom range UI.
- `OverviewCard` and `MiniStatCard` own the summary metric shell.
- `FoodEntryRow` owns expanded entry rows.
- `BottomComposer`, `ComposerActionBar`, `FormField`, and `MacroSplitPreview` own adjustment composer structure.
- `AsyncIconActionButton` and `ActionMenu` own delete/action feedback.
- `appIcons` owns icon identity, including the status icon dedupe.

### Known local ownership to monitor

- History day-card composition is History-local because the exact date/macro scroller/card header is not yet reused elsewhere. Do not copy it into another screen; promote it first if reused.
- History overview still composes generic mini stats. If this pattern repeats, consider a named history/analytics stat variant rather than local overrides.

### Guardrails

- Do not change history data loading, day sorting, range filtering, adjustment calculation, premium gating, or delete behavior during visual work.
- Keep expanded entry lists internally scrollable and touch-safe.
- Keep adjustment editing inside the shared composer shell.

## Phase 8 — Insights redesign

### Status

Pending.

Insights must not be audited as completed yet. Future work should likely begin by extracting shared chart containers, tooltip/config helpers, and analytics cards before changing visuals.

## Phase 9 — Profile redesign

### Status

Pending.

Profile must not be audited as completed yet. Future work should likely reuse settings/action-list primitives that may come from More after the pattern is proven.

## Phase 10 — Projection simulator redesign

### Status

Pending.

Projection must not be audited as completed yet. Calculation logic and projection assumptions must stay isolated from visual work.

## Phase 11 — Public pages redesign

### Status

Separate track.

Public pages are not part of the authenticated completed-screen audit unless explicitly requested.

## Final design-system audit target

At the end of the authenticated redesign, the app should have a clear structure:

```text
tokens.css
  owns reusable visual decisions

shared UI primitives
  own reusable visual and interaction patterns

feature shared components
  own repeated food, macro, composer, log, and settings patterns

screen CSS modules
  own layout and composition only
```

## Required validation after implementation phases

Run where available:

```bash
npm run test
npm run lint
npm run build
node ./scripts/check-generated-artifacts.mjs
node ./scripts/check-style-ownership.mjs
node ./scripts/check-typography-guardrails.mjs
node ./scripts/check-typography-contrast.mjs
```

For visual/mobile phases also check:

- desktop layout
- mobile layout
- top/bottom nav spacing
- modal/sheet internal scroll
- virtual keyboard behavior where input fields are touched
- no new console or accessibility warnings in touched scope
- no unexpected business logic changes

## Delivery requirements

Each implementation package must include:

1. Updated-files-only ZIP.
2. Full repo ZIP.
3. File-by-file explanation.
4. Validation results.
5. Clear statement of what was not changed.
6. Risks and assumptions.

Do not provide partial snippets. Do not ask the user to manually insert code. Do not combine unrelated redesign phases without explicit approval.
