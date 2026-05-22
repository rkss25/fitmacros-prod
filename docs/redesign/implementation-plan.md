# fitmacros unified screen redesign implementation plan

_Last updated: 2026-05-22_

## Purpose

This document is the active implementation plan for the fitmacros authenticated app redesign.

The redesign is not only a visual refresh. Its main goal is to make the app easier to maintain, safer to change, and stronger on mobile by moving repeated UI decisions into shared components, shared primitives, and centralized CSS tokens.

The composer vs food-details macro split mismatch is the exact class of issue this plan is meant to prevent. If two surfaces are intended to look or behave the same, visual similarity is not enough. They must share the same component, helper, token, or documented primitive.

The rejected History redesign attempt adds one more lesson: structural cleanup is not enough. A screen must also extend the already-approved design language from completed screens.

## Non-negotiable implementation rules

1. Always inspect the actual uploaded/latest repo before changing code or docs.
2. Preserve approved behavior unless the user explicitly asks for removal or rollback.
3. Prefer shared tokens, shared components, shared primitives, and shared layout shells before screen CSS.
4. Screen CSS may own local layout/composition only.
5. Do not mix unrelated screens, business logic, Firebase, auth, billing, ads, analytics, or macro calculation changes into visual redesign packages.
6. Do not create temporary screen-owned theme systems.
7. Keep changes small enough to review unless the user explicitly approves a broader token/audit pass.
8. Provide ZIP delivery with full updated files only and a full repo ZIP.
9. Run validation or clearly report what could not be run.
10. A redesign is not complete until the user accepts that it visually belongs with the completed screens.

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

The following areas are the only approved completed/currently redesigned scope for shared-UI audit and design-language reference:

- Onboarding
- Today
- Quick Log
- Meals
- More menu
- Shared composers
- Shared food/macro UI used by completed screens

## Explicitly not completed yet

The following screens must not be treated as completed redesigns and must not be audited as completed until their redesign phase is approved and accepted:

- History
- Insights
- Profile
- Projection simulator

These screens may already consume shared infrastructure. That does not make them redesigned or complete.

## Mandatory process before redesigning a pending screen

Before coding a pending screen redesign, create or include a brief pattern map in the implementation plan/response.

Required mapping:

| Pending screen need | Approved completed-screen pattern to follow | Shared component/token owner |
|---|---|---|
| Screen shell / spacing | Today, Quick Log, Meals, or More rhythm | app shell / screen module |
| Summary metrics | Today hero or Meals overview, depending on purpose | `OverviewCard`, `MiniStatCard`, or dashboard-local primitive |
| Food/log rows | Today/Quick Log/Meals food row behavior | `FoodEntryRow` |
| Search/filter/range controls | Quick Log/Meals shared header or shared range controls | shared header/range primitive |
| Composer/modal | existing composer behavior | `BottomComposer` |
| Macro display | composer/details macro split | `MacroSplitPreview` |
| Icons | completed icon registry semantics | `appIcons` |
| Mobile scroll/touch | completed mobile behavior | shared shell/component first |

If a pending screen cannot map to an approved pattern, document the reason before creating a local pattern.

## Phase 0 — Foundation and standards

### Status

Active baseline; continue tightening as gaps are discovered.

### Goal

Establish shared design ownership and completed-screen design-language continuity before new screen redesign work expands.

### Required outcome

- Theme, accent, macro, semantic, surface, and text colors are token-owned.
- Shared component styling is preferred over screen styling.
- Mobile behavior standards are documented and enforced in shared shells.
- App icons route through `src/components/ui/appIcons.js` so icon identity is auditable and dedupable.
- Documentation clearly separates completed screen scope from pending screens.
- Future screen redesigns start from a completed-screen pattern map.

## Phase 1 — Shared authenticated shell and primitives

### Status

Mostly complete for current approved scope.

### Goal

Keep app shell, navigation, shared buttons, shared cards, search controls, scroll indicators, composer shells, food rows, and macro displays reusable.

### Guardrails

- Do not add per-screen composer sizing or drag behavior.
- Do not create screen-specific scroll indicators.
- Do not duplicate food row or macro split markup.
- Do not create local accent/macro color systems.
- Do not create new card/menu/row systems without checking completed patterns first.

## Phase 2 — Today redesign

### Status

Complete / polish-only.

### Current shared ownership

- `LogSectionCard` owns meal section shell treatment.
- `FoodEntryRow` owns logged food row presentation.
- `AsyncIconActionButton` owns delete action feedback.
- `AnalysisStateChip` owns guidance status tone mapping.
- Macro/calorie colors are tokenized.

### Watch items

- `TodaySummaryHeroCard` remains dashboard-local. If similar rings/side metrics are reused, extract a shared hero/ring primitive before copying.
- Today guidance should be compared with future Insights guidance before reuse.

## Phase 3 — Quick Log redesign

### Status

Complete / polish-only.

### Current shared ownership

- `SearchFilterQuickAddHeader` owns search/filter layout.
- `LogSectionCard` owns section card shell.
- `FoodEntryRow` owns food row behavior.
- `AsyncIconActionButton` owns add/log feedback.
- `BottomComposer` and `MealComposerForm` own composer behavior.

### Guardrails

Do not change quick-log logging behavior, favorites, curated foods, templates, or macro calculations during visual polish.

## Phase 4 — Meals redesign

### Status

Complete / polish-only.

### Current shared ownership

- `SearchFilterQuickAddHeader` owns search/filter layout.
- `TemplateLibrarySection` owns template list composition.
- `FoodEntryRow` owns food rows.
- `ActionMenu` owns menu behavior.
- `MiniStatCard` owns compact stat card structure.
- `BottomComposer`, `MealComposerForm`, and `FoodIconPickerField` own composer/form/icon picker behavior.

### Watch items

- Recurring/auto-log setting controls are local. If Profile/settings needs similar controls, extract a shared `SettingRow` / `SegmentedControl` pattern instead of copying.

## Phase 5 — More menu redesign

### Status

Complete / polish-only.

### Current shared ownership

- More overlay owns its specific edge sheet/drag placement.
- `IconButton` owns close/action button behavior.
- `ScrollDownIndicator` owns scroll affordance behavior.
- `appIcons` owns icon identity.
- theme/accent state is centralized through UI store and root tokens.

### Watch items

- More menu rows are local for now. If Profile/settings later needs similar rows, extract a shared settings/menu row primitive.

## Phase 6 — Onboarding redesign

### Status

Complete / polish-only.

### Current shared ownership

- `OnboardingLayout` owns fixed top/progress and bottom action rail behavior for the onboarding flow.
- `ChoiceCard`, `Button`, `IconButton`, and `ScrollDownIndicator` are shared.
- icon colors and macro colors are token-driven.

### Watch items

- `DateSelectField` and `PrecisionSlider` are custom onboarding controls. They may remain onboarding-local until reused elsewhere.
- Onboarding has its own question/frame typography structure. This is acceptable inside onboarding, but new authenticated screens should not copy it directly.

## Phase 7 — History redesign redo

### Status

Redesign pass delivered / user review pending. Do not mark accepted complete until the user confirms the visual result.

### Goal

Bring History into the shared redesign system without changing history loading, range filtering, sorting, adjustment, delete, or premium-gating behavior.

### Applied pattern map

| History need | Approved pattern to follow |
|---|---|
| Overall page rhythm | Today / Quick Log / Meals screen spacing, not a new card rhythm. |
| Range controls | Existing shared `DateRangeControls`. |
| Results section shell | `LogSectionCard` section language from Today/Quick Log/Meals. |
| Day grouping | Food-row-adjacent density and `FoodEntryRow`-like surface; no separate new card language. |
| Expanded entries | `FoodEntryRow` exactly. |
| Adjustment composer | `BottomComposer`, shared form controls, and `MacroSplitPreview`. |
| Summary stats | Existing `OverviewCard` and `MiniStatCard` treatment only. |
| Empty/error/loading | Existing `InlineNotice`, `EmptyState`, and `SectionLoadingState`. |
| Mobile behavior | Existing internal scroll containment patterns, safe spacing, and touch-target rules. |
| Icons | `appIcons`; utility icons neutral unless semantic. |

### Guardrails

- Do not change history data loading, day sorting, range filtering, adjustment calculation, premium gating, or delete behavior during visual work.
- Do not introduce a new visual language just because History has different data.
- Do not mark History accepted complete until the user accepts the visual result.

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

Projection must not be audited as completed yet. Future work must preserve calculation/domain boundaries and focus only on shared forms/cards/results presentation.

## Completion checklist for any future screen

A future screen can be considered redesigned only if:

- it maps its major UI patterns to completed-screen language before implementation
- it uses shared components where available
- mobile scroll/touch/keyboard behavior is verified
- colors and typography are token/component-owned
- app icons come from `appIcons`
- no business logic is changed for visual work
- validation passes or failures are clearly reported
- the user accepts the visual result
