# Screen redesign shared UI audit

_Last updated: 2026-05-22_

## Purpose

This audit records where the completed or mostly completed redesigned screens are already using shared UI correctly, and where local implementations still risk future drift.

The key lesson from the recent macro split issue is that visual similarity is not enough. If two areas should behave the same, they should share the same component or the same tokenized helper. Composer macro split and food details macro split now share `MacroSplitPreview`; future redesign work should follow that same standard.

## Audit scope

Audited areas:

- App shell, top navigation, bottom navigation
- More overlay
- Onboarding
- Today dashboard
- Quick Log
- Meals/templates
- History
- Insights
- Shared food row/details/composer components
- Shared theme/accent/macro tokens

Not treated as completed redesign scope yet:

- Projection simulator
- Profile full redesign
- Premium/account/notifications utility screens
- Public marketing/legal pages

## Architecture rules going forward

1. If a visual pattern appears in two completed screens, prefer a shared component or shared CSS token.
2. Screen CSS may own layout composition, but not reusable color, typography, button, row, modal, icon, or card language.
3. Shared components should receive content and behavior from screens, not screen-owned formatting overrides.
4. Theme/accent/macro/semantic colors must be tokenized.
5. JSX inline styles are acceptable only for dynamic values such as progress, chart data, CSS variables, and measured drag/scroll state.
6. Do not create screen-specific fixes for shared issues. Fix the shared component first.

## Current shared implementation strengths

### App shell and navigation

Current implementation:

- `src/components/layout/AppShell.jsx`
- `src/components/layout/TopNav.jsx`
- `src/components/layout/BottomNav.jsx`
- `src/features/more/MoreOverlay.jsx`

Status: **good shared ownership**

Notes:

- More overlay is mounted in the shell and controlled through `uiStore`.
- Bottom nav uses Meals as a first-class destination.
- More is an overlay with adaptive height and current-screen awareness.
- More theme/accent rows update shared preferences, not local screen state.

Watch item:

- `src/features/more/MoreScreen.jsx` still exists because More menu links render nested support/about/article/delete/account flows through the existing `more` route mapping. This is not dead code. Do not delete unless route handling is redesigned.

### Shared composer system

Current implementation:

- `src/components/ui/BottomComposer.jsx`
- `src/components/ui/BottomComposer.module.css`

Status: **good shared ownership**

Used by:

- Quick Add composer
- History adjustment editor
- Meals template create/edit composers
- Food icon picker
- Consent preferences

Notes:

- Composer sizing, drag behavior, scroll indicator, top handle, footer/header containment, and mobile keyboard stability are shared.
- Future composer visual changes should happen here first.

Watch item:

- Some composer contents still set local surfaces through variables such as `--composer-summary-empty-surface`. Keep these variables if they are content-specific, but avoid hardcoding surfaces per screen.

### Food entry row and food details

Current implementation:

- `src/components/ui/FoodEntryRow.jsx`
- `src/components/ui/FoodEntryRow.module.css`
- `src/components/ui/FoodEntryDetailsPopup.jsx`
- `src/components/ui/FoodEntryDetailsPopup.module.css`

Status: **good shared ownership**

Used by:

- Today meal category cards
- Quick Log sections
- Meals template sections
- History day cards

Notes:

- Food row has a two-line total layout: name row plus macro row.
- Long names use drag-to-reveal, then reset back to truncated rest state.
- Food details title is limited to two lines.
- Food details action area supports shared favorite/action controls.

Watch item:

- Any new food-log surface should consume `FoodEntryRow` unless it has a clearly different product purpose.

### Macro split display

Current implementation:

- `src/components/ui/MacroSplitPreview.jsx`
- `src/components/ui/MacroSplitPreview.module.css`
- `src/lib/ui/macroSplit.js`

Status: **good shared ownership after latest fix**

Used by:

- Composer food summary / macro split preview
- History adjustment composer
- Food details popup

Notes:

- Macro colors are tokenized through `var(--macro-protein)`, `var(--macro-carbs)`, and `var(--macro-fat)`.
- Details and composer no longer have separate macro ring/list implementations.

Watch item:

- If Today hero macro rings need the same mini ring treatment later, extract a dedicated ring primitive instead of copying `MacroSplitPreview` internals.

### Search/filter header

Current implementation:

- `src/components/ui/SearchFilterQuickAddHeader.jsx`
- `src/components/ui/SearchField.jsx`

Status: **good shared ownership**

Used by:

- Quick Log
- Meals/templates

Notes:

- Search input, clear button, filter slots, and spacing are shared.
- Future searchable food/template screens should reuse this header.

### Date range controls

Current implementation:

- `src/components/ui/DateRangeControls.jsx`

Status: **good shared ownership**

Used by:

- History
- Insights range toolbar wrapper

Watch item:

- `InsightsRangeToolbar` wraps `DateRangeControls` with local range grouping. This is acceptable if Insights needs different range semantics, but future History/Insights toolbar changes should check whether the wrapper can become a shared analytics toolbar.

### Mini stat cards

Current implementation:

- `src/components/ui/MiniStatCard.jsx`
- `src/components/ui/MiniStatCard.module.css`

Status: **mostly good shared ownership**

Used by:

- History summary stats
- Meals overview stats
- Profile sticky summary
- Macro split cards

Notes:

- Supports local variables for icon size/stroke where needed.
- Meals overview utility icons are now neutral and no longer maintain one-off colors.

Watch item:

- If multiple screens need the same neutral utility-stat treatment, consider a named `variant="utility"` instead of relying on CSS variable overrides from each caller.

## Gaps to capture before future redesign work

### Gap 1 — Today hero metric/ring primitives are still local

Files to review:

- `src/features/dashboard/components/TodaySummaryHeroCard.jsx`
- `src/features/dashboard/components/TodaySummaryHeroCard.module.css`
- `src/features/dashboard/components/hero/*`

Current status: **acceptable but should be watched**

Why it matters:

- Today hero is visually important and uses local Recharts/custom metric composition.
- Eaten/Burned side metrics now have manually aligned icon size/stroke.
- If similar hero rings or side-metric groups appear elsewhere, local duplication would create drift.

Recommended future action:

- Do not refactor immediately.
- If Projection/Profile/Insights need similar hero metrics, extract shared primitives such as `HeroMetricPair`, `NutritionRing`, or `DashboardRingMetric`.

### Gap 2 — Chart visual configuration is not fully centralized

Files to review:

- `src/features/dashboard/lib/chartTheme.js`
- `src/features/insights/components/InsightsTrendMetricCards.jsx`
- `src/features/insights/components/InsightsTrendSlideDeck.jsx`
- `src/components/ui/analyticsSurfacePrimitives.js`

Current status: **partially shared**

Why it matters:

- Some chart colors and tooltip/grid styles still live in feature JSX or feature helpers.
- Insights uses local constants for adherence/consistency color families.
- A future theme/accent/macro color change could miss local chart constants.

Recommended future action:

- Create or expand a shared chart theme helper for grid, cursor, tooltip, semantic chart tones, and metric colors.
- Keep chart data logic in feature view-models, but move repeated visual chart treatment into shared UI/lib.

### Gap 3 — Analytics/insights cards still have local card/tone styling

Files to review:

- `src/features/insights/components/InsightsHighlightsSection.jsx`
- `src/features/insights/components/InsightsHighlightsSection.module.css`
- `src/features/insights/components/InsightsTrendMetricCards.module.css`
- `src/components/ui/AnalysisStateChip.*`

Current status: **needs shared-system pass before major Insights polish**

Why it matters:

- Insights has multiple local card/tone treatments that overlap with shared analytics primitives.
- Future color/typography changes could require edits in several Insights files.

Recommended future action:

- Consolidate repeated insight card and tone patterns into reusable analytics cards/chips.
- Avoid changing visual language screen-by-screen.

### Gap 4 — Onboarding controls are custom and should stay isolated unless reused

Files to review:

- `src/features/profile/onboarding/components/PrecisionSlider.jsx`
- `src/features/profile/onboarding/components/DateSelectField.jsx`
- `src/features/profile/onboarding/components/QuestionFrame.jsx`

Current status: **acceptable custom feature UI**

Why it matters:

- Onboarding uses custom ruler/date interactions that are appropriate for onboarding.
- They should not be copied into Profile or Projection manually.

Recommended future action:

- If Profile editing later adopts ruler/date controls, promote the interaction into a shared primitive first.
- Do not duplicate the onboarding CSS/gesture logic in another screen.

### Gap 5 — Profile sticky summary and section layout are local

Files to review:

- `src/features/profile/components/ProfileStickySummary.jsx`
- `src/features/profile/components/ProfileStickySummary.module.css`
- `src/features/profile/components/ProfileInformationSection.*`
- `src/features/profile/components/ProfileMacrosSection.*`

Current status: **pending redesign/shared audit**

Why it matters:

- Profile uses shared MiniStatCard, but section structure/sticky summary treatments are still feature-local.
- When Profile is redesigned, it should reuse authenticated screen layout primitives and shared form/section components.

Recommended future action:

- Audit Profile when its redesign starts.
- Reuse `FormField`, `FieldGrid`, `MiniStatCard`, `Button`, shared section headers, and any future summary primitive.

### Gap 6 — Projection simulator is not yet aligned to the completed redesign system

Files to review:

- `src/features/projection/*`

Current status: **pending redesign**

Why it matters:

- Projection has many local panels, macro sections, planning sections, and report overlays.
- It is likely to duplicate card/form/action patterns already solved in Today/Meals/Profile.

Recommended future action:

- Before redesigning Projection, audit for reusable form sections, summary cards, macro previews, and report overlay primitives.
- Do not restyle Projection opportunistically during unrelated fixes.

### Gap 7 — Public page design system is intentionally separate

Files to review:

- `src/features/public/*`
- `src/components/layout/Public*`

Current status: **separate track**

Why it matters:

- Authenticated redesign tokens should not accidentally flatten public marketing typography.
- Public pages can share app tokens, but their layout/typography requirements are different.

Recommended future action:

- Treat public pages as their own redesign phase if needed.

### Gap 8 — Hardcoded semantic fallback colors remain in some JSX/CSS

Examples found:

- `src/features/dashboard/lib/chartTheme.js`
- `src/features/dashboard/components/hero/heroCardPrimitives.js`
- `src/features/insights/components/InsightsHighlightsSection.jsx`
- `src/features/insights/components/InsightsTrendMetricCards.jsx`
- `src/components/ui/AnalysisStateChip.module.css`
- `src/components/ui/AutoLogIndicator.jsx`

Current status: **low-to-medium risk**

Why it matters:

- Many values are fallback colors inside `var(...)`, which is acceptable short term.
- Some values are direct constants and should move to tokens if they are part of visual identity.

Recommended future action:

- Convert repeated hardcoded semantic/chart colors into tokens during the next chart/insights pass.
- Do not change behavior or chart data logic while doing this.

## Completed screen-by-screen audit

### Onboarding

Status: **mostly complete**

Shared strengths:

- Uses shared app tokens and the shared scroll indicator.
- Uses consistent onboarding layout and step components.
- Date reel gesture was stabilized through the onboarding field implementation.

Remaining gaps:

- Date and ruler controls are custom. Acceptable for onboarding, but they should not be copied elsewhere.
- If Profile editing receives similar controls, promote to shared primitives.

### Today

Status: **mostly complete**

Shared strengths:

- Uses shared app shell, bottom nav, food rows, mini stat cards, guidance list, and tokenized macro colors.
- Meal category food rows use `FoodEntryRow`.
- Food details launched from rows now uses shared macro details.

Remaining gaps:

- Hero ring and side-metric composition is local.
- Recharts ring behavior is intentionally local for now due to approved Today-specific hero requirements.

### Quick Log

Status: **mostly complete**

Shared strengths:

- Uses shared search/filter header.
- Uses shared food row and food details.
- Quick Add composer uses shared BottomComposer.
- Favorites/templates/curated sections are aligned with shared row/list patterns.

Remaining gaps:

- Some section-level icon/color presentation remains screen-local, which is acceptable while Quick Log has unique library grouping.

### Meals/templates

Status: **mostly complete**

Shared strengths:

- Uses shared search/filter header, BottomComposer, FoodEntryRow, ActionMenu, MiniStatCard, and recurring settings sections.
- Overview utility icons are now neutral instead of one-off colored icons.

Remaining gaps:

- Recurring settings and template settings cards still carry local card details. If reused elsewhere, promote to shared card variants.

### History

Status: **mostly complete**

Shared strengths:

- Uses shared DateRangeControls.
- Uses shared FoodEntryRow and FoodEntryDetailsPopup.
- History adjustment editor uses shared BottomComposer and MacroSplitPreview.

Remaining gaps:

- Results day card grouping remains feature-local, which is acceptable unless reused by Today/Insights.

### Insights

Status: **partially complete**

Shared strengths:

- Uses shared DateRangeControls through an Insights wrapper.
- Uses shared `AnalysisStateChip` and analytics surface primitives in some places.

Remaining gaps:

- Chart visual config and metric-card tone styling are still feature-local.
- This should be the next shared-system audit before additional Insights visual polish.

### More

Status: **complete / polish-only**

Shared strengths:

- Uses app shell overlay state.
- Uses shared scroll indicator.
- Uses global theme/accent preferences.
- Uses tokenized accent colors.

Remaining gaps:

- More menu row primitives are local to the overlay, which is acceptable because the overlay is a specialized navigation surface.

## Recommended next redesign sequence

1. Freeze current completed screens unless a specific bug/polish issue appears.
2. Before redesigning another screen, check whether it can consume existing shared primitives.
3. Do the next shared audit in this order:
   - Insights chart/theme primitives
   - Profile section/form summary primitives
   - Projection panel/form/report primitives
4. Only then continue broad screen redesign.

## Do-not-regress checklist

Before any future redesign package is accepted, verify:

- Food rows still use `FoodEntryRow`.
- Food details and composers still use `MacroSplitPreview` for macro split UI.
- Composer surfaces still use `BottomComposer`.
- Scroll indicators still use `ScrollDownIndicator`.
- Theme/accent changes still flow through document attributes and `tokens.css`.
- Macro colors still flow through macro tokens.
- Utility/stat icons remain neutral unless they have semantic meaning.
- No new hardcoded accent/macro colors are introduced in completed screens.
- Screen CSS owns layout only, not shared visual language.
