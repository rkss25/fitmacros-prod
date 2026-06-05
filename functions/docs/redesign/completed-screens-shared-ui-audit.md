# Completed screens shared UI and mobile-readiness audit

_Last updated: 2026-05-22_

## Purpose

This audit checks only the approved redesigned scope against the current fitmacros redesign standards. It is intentionally strict because the goal is maintainability, mobile readiness, and visual-language continuity.

The macro split drift between composer and food details is the example this audit is meant to prevent: two UI areas looked related but were not fully sharing the same source of truth. Future redesign work must catch that type of divergence before it becomes another bug.

## Approved audit scope

Only these areas are included:

- Onboarding
- Today
- Quick Log
- Meals
- More menu
- Shared composers
- Shared food and macro UI

Explicitly excluded:

- History
- Insights
- Profile
- Projection simulator
- Public pages
- Utility/account/premium/notifications screens

History now has a redesign pass delivered for user review. It is still excluded from the approved completed-screen audit until the user accepts the visual result.

## Approved design-language inventory

Any future screen redesign must begin by mapping the new screen to these approved patterns.

### Screen shell and spacing

Approved patterns:

- authenticated screens use the shared app shell and content frame spacing
- completed screens keep content between fixed top/bottom app chrome
- mobile spacing is compact and safe-area aware
- large empty vertical gaps are avoided unless they are part of a deliberate empty state

Reference areas:

- Today screen section stack
- Quick Log and Meals section spacing
- More overlay viewport/safe-area placement
- Onboarding fixed top/bottom rails as a special flow shell

Standard:

A future screen should not invent a new page rhythm. It should first try to use the completed screen stack density and spacing roles.

### Card and section language

Approved patterns:

- `Card` for general elevated surfaces
- `OverviewCard` and `MiniStatCard` for compact summary stats
- `LogSectionCard` for food/log grouped sections
- More profile card as a special prominent card, not a general screen-card pattern

Reference areas:

- Today hero and meal cards
- Meals overview cards and template sections
- Quick Log category sections
- More profile/list surface

Standard:

Do not create a new screen-specific card system if one of these existing shells fits the product purpose.

### Food row language

Approved source of truth:

- `FoodEntryRow`
- `FoodEntryDetailsPopup`

Approved behavior:

- row stays within the two-row model
- first row is a drag-to-reveal food name that resets after release
- second row contains macro details
- action lane sizing is shared
- food details title is max two lines

Reference areas:

- Today logged entries
- Quick Log items
- Meals template entries

Standard:

Any future food-log/list surface must use `FoodEntryRow` unless a different product purpose is explicitly approved.

### Macro display language

Approved source of truth:

- `MacroSplitPreview`
- `macroSplit.js`
- macro tokens in `tokens.css`

Approved behavior:

- composer food summary and food details use the same macro split component
- macro colors come from tokens, not local hardcoded colors
- local macro ring/list duplication is not allowed

Standard:

If a future screen needs the same macro split/ring/list concept, extend the shared macro component or create a shared chart primitive. Do not duplicate markup/styles locally.

### Toolbar/search/filter language

Approved source of truth:

- `SearchFilterQuickAddHeader`
- `SearchField`
- shared date/range controls where used

Reference areas:

- Quick Log
- Meals

Standard:

Do not add local search input structures to completed or future redesigned screens unless the shared header cannot support the product need.

### Composer and overlay language

Approved source of truth:

- `BottomComposer`
- `ScrollDownIndicator`
- `IconButton`

Approved behavior:

- composer mobile bottom sheet is shared
- drag handle and hit area are shared
- internal scroll is owned by the composer body
- scroll-down indicator has a small visible arrow and normal icon-button hit target
- More overlay owns its edge-drag and safe-area placement

Standard:

Per-screen composer sizing, drag behavior, keyboard viewport fixes, or scroll indicators are not allowed.

### Icon language

Approved source of truth:

- `src/components/ui/appIcons.js`

Approved behavior:

- app source imports icons from `appIcons`
- registry owns identity only
- consuming components own size/stroke/color
- utility/stat icons are neutral unless semantic/category meaning exists

Standard:

Do not import directly from `lucide-react` in app source. Do not allow unrelated concepts in the same surface to use confusingly similar icons.

### Color language

Approved roles:

- accent: active/highlight/personalization
- macro: calories/protein/carbs/fat
- semantic: success/warning/danger/failure
- meal category: breakfast/lunch/dinner/snack
- neutral: text, muted text, surfaces, borders, utility icons

Standard:

Use tokens. Do not create one-off local color families. If icons are utility/stat icons, keep them neutral and adjust size/stroke instead of adding another decorative color.

### Typography language

Approved behavior:

- repeated roles use tokens or shared component CSS
- menu labels, metric labels, values, helper copy, and card titles should keep the same rhythm across completed screens
- screen CSS should not invent a new type scale for an existing role

Standard:

Future screens must map text to an existing role before creating new typography.

## Current shared UI strengths

### Shared composer shell

Source of truth:

- `src/components/ui/BottomComposer.jsx`
- `src/components/ui/BottomComposer.module.css`

Used by completed scope through Quick Log, Meals, and food/icon composer flows.

Status: **Good shared ownership**

Do not add per-screen composer sizing, per-screen drag logic, or screen-owned keyboard viewport fixes.

### Shared food row and details

Source of truth:

- `src/components/ui/FoodEntryRow.jsx`
- `src/components/ui/FoodEntryRow.module.css`
- `src/components/ui/FoodEntryDetailsPopup.jsx`
- `src/components/ui/FoodEntryDetailsPopup.module.css`

Status: **Good shared ownership**

Future food rows should consume this system.

### Shared macro split display

Source of truth:

- `src/components/ui/MacroSplitPreview.jsx`
- `src/components/ui/MacroSplitPreview.module.css`
- `src/lib/ui/macroSplit.js`

Status: **Good shared ownership after latest correction**

Composer and details no longer duplicate macro split/ring UI. Macro colors are tokenized.

### Shared search/filter header

Source of truth:

- `src/components/ui/SearchFilterQuickAddHeader.jsx`
- `src/components/ui/SearchField.jsx`

Status: **Good shared ownership**

Used by Quick Log and Meals.

### Shared log section card

Source of truth:

- `src/components/ui/LogSectionCard.jsx`
- `src/components/ui/LogSectionCard.module.css`

Status: **Good shared ownership**

Used by food/log grouped sections.

### Shared async action feedback

Source of truth:

- `src/components/ui/AsyncIconActionButton.jsx`

Status: **Good shared ownership**

Do not recreate plus/spinner/check/delete sequences locally.

### Shared theme/accent/macro tokens

Source of truth:

- `src/styles/tokens.css`
- `src/lib/hooks/useAnalyticsContext.js`
- `src/stores/uiStore.*`

Status: **Good shared ownership with watch items**

Accent, theme, macro, danger, and neutral roles are centralized.

## Completed screen audit details

## Onboarding

Status: **Complete / polish-only**

Shared usage confirmed:

- shared `Button`
- shared `IconButton`
- shared `ChoiceCard`
- shared `ScrollDownIndicator`
- centralized accent/macro/icon tokens

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P2 | `DateSelectField` and `PrecisionSlider` are custom onboarding controls. | Keep local for now. Promote only if another approved screen needs a date reel or precision ruler. |
| P2 | Onboarding-specific question/frame typography is local to onboarding components. | Accept inside onboarding; do not copy to normal authenticated screens. |
| P1 | Onboarding unit/option controls are local. | If Profile/Projection later need similar controls, extract a shared segmented-toggle/option primitive instead of copying. |

Mobile readiness: **Good, with watch items**

- Date reel pointer/wheel handling is stabilized.
- Ruler/slider gestures are mobile-critical and should not be modified casually.
- Onboarding owns a distinct flow shell, which is acceptable.

## Today

Status: **Complete / polish-only**

Shared usage confirmed:

- `LogSectionCard` for meal cards
- `FoodEntryRow` for logged foods
- async row actions
- `AnalysisStateChip` tone mapping for guidance/status surfaces
- tokenized macro/calorie colors
- centralized icons through `appIcons`

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | Today hero ring/side metric composition is still local to `TodaySummaryHeroCard`. | Keep local while only Today uses it. If another screen needs similar rings, extract shared `HeroMetricRing` / `HeroMetricRow` primitives before reuse. |
| P2 | `TodayGuidanceCard` is Today-local though guidance concepts may later appear in Insights. | Keep local until Insights redesign starts. During Insights redesign, compare against shared guidance components before copying. |
| P2 | Today has local dismiss/ad wrapper layout classes. | Accept as screen composition unless repeated in another approved screen. |

Mobile readiness: **Good**

- meal logs remain single-column
- row actions are shared
- screen content scrolls between fixed app chrome

Strict protection:

Do not change dashboard engine logic, food logging, burned-calorie calculations, or meal grouping during visual refactors.

## Quick Log

Status: **Complete / polish-only**

Shared usage confirmed:

- `SearchFilterQuickAddHeader`
- `LogSectionCard`
- `FoodEntryRow`
- `AsyncIconActionButton`
- `BottomComposer`
- `MealComposerForm`

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P2 | Quick Log owns section composition/order and sticky search stack. | Accept as screen composition. Do not move unless Meals needs identical sticky behavior beyond the shared header. |
| P2 | Decorative section icon colors are screen-level classes. | Accept only if token-backed and decorative. Do not add more one-off colors casually. |
| P1 | Add/log action lane sizing depends on shared constants from `FoodEntryList.constants.js`. | Keep shared. If more list layouts need it, consider moving action-lane sizing into a row/list primitive. |

Mobile readiness: **Good**

- search/filter header is shared
- composer behavior is shared
- food rows use shared two-row/drag-reveal behavior

## Meals

Status: **Complete / polish-only**

Shared usage confirmed:

- `SearchFilterQuickAddHeader`
- `LogSectionCard`
- `FoodEntryRow`
- `TemplateLibrarySection`
- `ActionMenu`
- `MiniStatCard`
- `BottomComposer`
- `MealComposerForm`
- `FoodIconPickerField`

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | Recurring/auto-log settings card contains local settings/segmented-control styling. | If Profile/settings later need similar controls, create shared `SettingRow` / `SegmentedControl` rather than copying. |
| P2 | Template overview uses `MiniStatCard` variables for neutral utility icons. | Accept. If repeated elsewhere, create a named `MiniStatCard` variant. |
| P2 | Template library section has feature-specific layout. | Accept while only Meals uses it. Do not copy to another screen without promoting. |

Mobile readiness: **Good, with watch items**

- action menu is shared
- composer flows are shared
- card density is compact enough for mobile
- recurring settings controls should be checked during future settings/profile redesigns

## More menu

Status: **Complete / polish-only**

Shared usage confirmed:

- `IconButton` for close/action behavior
- `ScrollDownIndicator`
- centralized theme/accent state
- centralized app icons
- More overlay CSS owns the More-specific edge sheet behavior

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P2 | More menu row styling is More-local. | Accept while More is the only approved menu surface. If Profile/settings needs similar rows, extract a shared menu/settings row primitive. |
| P2 | Theme/accent rows are special inline controls inside the menu list. | Accept. Keep active state as neutral underline only. |
| P2 | Profile card is darker/special. | Accept as a More-specific identity card, not a general card pattern. |

Mobile readiness: **Good**

- overlay uses safe-area placement
- vertical drag edge has a larger hit area
- content scrolls internally
- click/hover states have been tuned for touch

## Shared composers and shared food/macro UI

Status: **Complete / maintain**

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | Bottom composer owns key mobile behavior. | Do not fork composer behavior per screen. |
| P1 | `FoodEntryRow` owns the two-row row system and drag-to-reveal behavior. | Do not create new food rows locally. |
| P1 | `MacroSplitPreview` owns macro split display. | Do not create local macro split rings/lists. |
| P2 | Scroll-down indicator has small visible size but normal hit target. | Keep this pattern for future small clickable affordances. |

## Current P1 backlog for approved scope

1. Keep watching Today hero rings. If reused anywhere, promote to shared chart/hero primitive before copying.
2. Do not copy Meals recurring/settings-card local styles. Extract only when Profile/settings redesign needs the same pattern.
3. Keep `FoodEntryRow`, `MacroSplitPreview`, `BottomComposer`, `SearchFilterQuickAddHeader`, and `ScrollDownIndicator` as hard source-of-truth components.
4. During every future mobile polish pass, test tap targets, internal scroll, and keyboard behavior on phone-sized viewports first.

## History redesign redo requirements

History is the next screen to redesign, but it is not part of the completed audit.

Before another History implementation, create a mapping like this:

| History need | Approved pattern to follow |
|---|---|
| Date/range controls | Existing shared date/range toolbar behavior; do not invent a new toolbar style. |
| Day grouping | Match the density and section rhythm of Today/Quick Log food-log sections. |
| Expanded food entries | Use `FoodEntryRow` exactly. |
| Adjustment composer | Use `BottomComposer`, shared form controls, and shared macro display. |
| Empty/error/loading states | Match completed-screen neutral card/notice style. |
| Mobile scrolling | Use internal containment only where the approved screens already do; do not create a new scroll model. |
| Icons | Use `appIcons`; keep utility icons neutral unless semantic. |

History must not introduce a new visual card language, row density, typography scale, or mobile scroll behavior unless the difference is explicitly approved.


## History redesign pass — user review pending

History was reworked after the rejected attempt by mapping its product needs back to approved patterns:

- Date range selection now uses the active History range toolbar implementation; the old `DateRangeControls` primitive was removed during POST-ARCH-04 cleanup after import checks confirmed it was unused.
- Summary statistics remain on shared `OverviewCard` and `MiniStatCard`.
- The results shell uses `LogSectionCard` instead of a custom admin/table frame.
- Each logged day now uses a row-like local composition that follows the density and neutral macro treatment of completed food/log sections.
- Expanded entries use `FoodEntryRow` and the shared log-section food row classes.
- Delete and adjustment actions use existing shared action primitives.
- Adjustment editing remains inside `BottomComposer`, and the form fields now use the shared `FormField` control styling.
- Scroll containment is local to the results and expanded entries only, so mobile scrolling is not pushed back to the page.

Status: **not yet accepted complete**. This pass should be judged visually by the user before History is added to the completed redesign baseline.
