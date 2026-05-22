# Completed screens shared UI audit

_Last updated: 2026-05-22_

## Purpose

This audit checks the currently completed redesigned areas against the implementation plan and `redesign-standards.md`.

The audit is intentionally strict. The goal is not to praise screens for looking better; the goal is to identify where maintainability or mobile readiness could still drift because a reusable pattern is local, duplicated, or not tokenized.

## Audit scope

Audited as completed/current redesigned scope:

- Onboarding
- Today
- Quick Log
- Meals
- More menu
- History
- Shared composers and shared food/macro UI used by those screens

Not audited as completed:

- Insights
- Profile
- Projection simulator
- Public pages
- Utility/account/premium/notifications screens

These out-of-scope screens may appear in shared-component import searches, but that does not make them part of the completed redesign audit.

## Audit standards applied

This audit uses the standards from `redesign-standards.md`:

- shared component first
- token-owned colors and typography roles
- screen CSS for composition only
- shared modal/sheet ownership
- mobile readiness as part of completion
- no local duplication of food, macro, composer, search, or action patterns

## Mobile readiness audit priority

Mobile readiness is the highest-priority audit lens for completed screens. The completed scope should be reviewed first for:

- touch target size and forgiveness
- accidental tap vs drag suppression
- keyboard/viewport stability
- internal scroll containment
- safe-area spacing
- bottom/top fixed chrome interaction
- overlay and composer usability on real phones
- instant active-state feedback for navigation controls

Current result: **Good after recent fixes, with continued watch items.** History has now entered completed-scope audit after the initial redesign pass.

Recent mobile-readiness fixes now considered part of the completed baseline:

- More overlay uses safe-area viewport placement instead of desktop dropdown placement.
- More overlay right-edge drag target spans the panel edge.
- Composer drag visual placement is preserved while the shell owns drag behavior.
- Food entry rows use tap-vs-drag handling and reset after drag reveal.
- Onboarding date reel uses pointer/wheel normalization to avoid touch misses and trackpad overscroll.
- Shared `ScrollDownIndicator` keeps a small visible surface with a normal icon-button-sized hit target.
- Bottom navigation active icon color now changes instantly instead of animating SVG stroke color.
- History results and expanded entry lists now use internal mobile scroll containment instead of global scroll-reveal overrides.

Strict rule: future mobile fixes must be applied at the shared shell/component layer first. Screen-level mobile patches are allowed only when the behavior is truly screen-specific.

## Completed-scope icon registry audit

Current source of truth:

- `src/components/ui/appIcons.js`

Status: **Good baseline established**

What changed in the current cleanup:

- Completed-scope direct Lucide imports were migrated into `appIcons`.
- Shared primitives used by completed screens now consume semantic icon entries from the registry.
- More, Today, Quick Log, Meals, onboarding, shared composers, shared rows, action menus, and app shell/navigation icons now have a single completed-scope icon inventory.
- Pending screen redesigns were not broadly migrated unless the icon belongs to shared navigation/shell code.

Why this matters:

- Icon identity is now easier to audit and dedupe.
- Weak icons can be replaced in one registry without hunting through completed screens.
- Future screen redesigns can adopt approved icons instead of introducing near-duplicates.

Strict rules:

- Do not import new completed-scope icons directly from `lucide-react`. Add them to `appIcons` with a semantic name.
- Do not change icon identity during registry cleanup unless the user explicitly asks.
- Do not use the registry to force size/stroke/color. Those remain component/token responsibilities.

## Current shared UI strengths

### Shared composer shell

Current source of truth:

- `src/components/ui/BottomComposer.jsx`
- `src/components/ui/BottomComposer.module.css`

Used in completed scope by:

- Quick Add composer
- Meals create/edit composers
- Food icon picker composer
- History adjustment composer

Also used elsewhere outside completed scope.

Status: **Good shared ownership**

Why this is good:

- modal width/height behavior is centralized
- mobile bottom-sheet behavior is centralized
- drag/hit-area behavior is centralized
- internal body scroll is centralized
- shared `ScrollDownIndicator` is used from the shell

Strict rule:

Do not add per-screen composer sizing, per-screen drag logic, or screen-owned keyboard viewport fixes.

### Shared food row and details

Current source of truth:

- `src/components/ui/FoodEntryRow.jsx`
- `src/components/ui/FoodEntryRow.module.css`
- `src/components/ui/FoodEntryDetailsPopup.jsx`
- `src/components/ui/FoodEntryDetailsPopup.module.css`

Used in completed scope by:

- Today meal cards
- Quick Log sections
- Meals template sections
- History expanded entries

Status: **Good shared ownership**

Why this is good:

- row height stays within the approved two-row model
- name row uses drag-to-reveal and resets after release
- details popup title is clamped to two lines
- action/favorite handling is passed through instead of locally restyled

Strict rule:

Any future completed food-log/list surface should consume `FoodEntryRow` unless a different product purpose is explicitly approved.

### Shared macro split display

Current source of truth:

- `src/components/ui/MacroSplitPreview.jsx`
- `src/components/ui/MacroSplitPreview.module.css`
- `src/lib/ui/macroSplit.js`

Used in completed scope by:

- composer food summary
- food details popup
- History adjustment composer

Status: **Good shared ownership after latest correction**

Why this is good:

- composer and details no longer duplicate macro split/ring UI
- macro colors are tokenized through `var(--macro-protein)`, `var(--macro-carbs)`, and `var(--macro-fat)`
- the recent macro ring mismatch is now resolved at the shared layer

Strict rule:

Do not recreate a local macro ring/list summary inside a screen or composer. If Today or another future screen needs the same macro preview, use or extend a shared primitive.

### Shared search/filter header

Current source of truth:

- `src/components/ui/SearchFilterQuickAddHeader.jsx`
- `src/components/ui/SearchField.jsx`

Used in completed scope by:

- Quick Log
- Meals

Status: **Good shared ownership**

Why this is good:

- search input styling is centralized
- clear button treatment is centralized
- filter slot layout is shared

Strict rule:

Do not add local search input structures to completed screens.

### Shared log section card

Current source of truth:

- `src/components/ui/LogSectionCard.jsx`
- `src/components/ui/LogSectionCard.module.css`

Used in completed scope by:

- Today meal cards
- Quick Log sections
- Meals overview/sections

Status: **Good shared ownership**

Why this is good:

- repeated food/log section card treatment is centralized
- screen-specific sections compose content instead of owning the shell design

Strict rule:

Do not create new local section-card shells for food/log lists in completed screens.

### Shared async icon action feedback

Current source of truth:

- `src/components/ui/AsyncIconActionButton.jsx`
- `src/components/ui/AsyncIconActionButton.test.jsx`

Used in completed scope by:

- Quick Log add/log actions
- Today delete actions through food-row action composition

Status: **Good shared ownership**

Why this is good:

- loading/spinner/success/error icon sequencing is centralized
- completed-result styling is opt-in
- action feedback does not require local screen animations

Strict rule:

Do not recreate plus/spinner/check/delete sequences locally.

### Shared theme/accent/macro tokens

Current source of truth:

- `src/styles/tokens.css`
- `src/lib/hooks/useAnalyticsContext.js`
- `src/stores/uiStore.*`

Status: **Good shared ownership with watch items**

Why this is good:

- theme supports system/dark/light
- accent choices are centralized through root `data-accent`
- macro colors are centralized
- More controls update the shared state instead of local styling

Watch item:

Some completed-scope files still include token fallback colors or chip preview literals. These are acceptable as compatibility fallbacks or visual previews, but new reusable design colors should be tokenized first.

## Completed screen audit details

## Onboarding

Status: **Complete / polish-only**

Main files reviewed:

- `src/features/profile/OnboardingFlowScreen.jsx`
- `src/features/profile/onboarding/*`
- `src/features/profile/onboarding/components/OnboardingLayout.jsx`
- `src/features/profile/onboarding/components/OnboardingLayout.module.css`
- `src/features/profile/onboarding/components/OnboardingShared.module.css`
- `src/features/profile/onboarding/components/DateSelectField.jsx`
- `src/features/profile/onboarding/components/PrecisionSlider.jsx`

Shared usage confirmed:

- uses shared `Button`
- uses shared `IconButton`
- uses shared `ChoiceCard`
- uses shared `ScrollDownIndicator`
- uses centralized accent/macro/icon tokens

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P2 | `DateSelectField` and `PrecisionSlider` are custom onboarding controls. | Keep local for now. Promote only if another completed screen needs a date reel or precision ruler. |
| P2 | Onboarding-specific question/frame typography is local to onboarding components. | Accept inside onboarding; do not copy to other authenticated screens. If reused, extract a shared question frame. |
| P1 | Onboarding still has local unit toggle and custom card-like controls in `OnboardingShared.module.css`. | If Profile/Projection later need the same unit/option controls, extract a shared segmented-toggle/option primitive instead of copying these classes. |

Mobile readiness status: **Good, with watch items**

- Date reel pointer/wheel handling has been stabilized.
- Ruler/slider gesture behavior is mobile-critical and should not be modified casually.
- Onboarding owns its own fixed top/progress and bottom action rail, which is acceptable because onboarding is a distinct flow shell.

## Today

Status: **Complete / polish-only**

Main files reviewed:

- `src/features/dashboard/DashboardScreen.jsx`
- `src/features/dashboard/components/TodaySummaryHeroCard.jsx`
- `src/features/dashboard/components/TodayGuidanceCard.jsx`
- `src/features/dashboard/components/MealCategoryLogCard.jsx`
- `src/features/dashboard/components/hero/*`

Shared usage confirmed:

- uses `LogSectionCard` for meal cards
- uses `FoodEntryRow` for logged foods
- uses shared async action behavior for row actions
- uses `AnalysisStateChip` tone mapping for guidance/status surfaces
- uses macro/calorie tokens

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | Today hero ring/side metric composition is still local to `TodaySummaryHeroCard`. | Keep local while only Today uses it. If Meals/Profile/Insights later need similar hero/ring metrics, extract shared `HeroMetricRing` / `HeroMetricRow` primitives. |
| P1 | `src/features/dashboard/components/hero/*` contains local chart/hero primitives and token fallback colors. | Do not expand these as global primitives until needed. If Today hero variants remain active, consider documenting them as dashboard-local primitives. |
| P2 | `TodayGuidanceCard` is Today-local even though guidance/list concepts may later appear in Insights. | Keep local until Insights redesign starts. During Insights redesign, compare against `EngineSmartInsightsList` before copying. |
| P2 | Today has local dismiss/ad wrapper layout classes. | Accept as screen composition unless repeated in another completed screen. |

Mobile readiness status: **Good**

- meal logs remain single-column on all viewports
- row actions are shared
- scroll behavior is screen content-owned between fixed app chrome

Strict protection:

Do not change dashboard engine logic, food logging, burned-calorie calculations, or meal grouping during Today visual refactors.

## Quick Log

Status: **Complete / polish-only**

Main files reviewed:

- `src/features/quick-log/QuickLogScreen.jsx`
- `src/features/quick-log/QuickLogScreen.module.css`
- `src/features/quick-log/components/QuickAddComposer.jsx`

Shared usage confirmed:

- uses `SearchFilterQuickAddHeader`
- uses `LogSectionCard`
- uses `FoodEntryRow`
- uses `AsyncIconActionButton`
- uses `BottomComposer`
- uses `MealComposerForm`

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P2 | Quick Log owns section composition/order and sticky search stack. | Accept as screen composition. Do not move unless Meals needs identical sticky behavior beyond shared header. |
| P2 | Decorative section icon colors are screen-level variables/classes. | Accept if token-backed and decorative only. Do not add more per-section one-off colors casually. |
| P1 | Add/log action lane sizing depends on shared constants from `FoodEntryList.constants.js`. | Keep this shared constants file. If more list layouts need it, consider moving action-lane sizing into a shared row/list primitive. |

Mobile readiness status: **Good**

- search/filter header is shared
- composer behavior is shared
- food rows use shared two-row/drag-reveal behavior
- fast logging behavior remains isolated from visual styling

Strict protection:

Do not alter quick-log logging behavior, favorites, curated foods, template logic, or macro calculations while polishing layout.

## Meals

Status: **Complete / polish-only**

Main files reviewed:

- `src/features/templates/FoodLibraryScreen.jsx`
- `src/features/templates/components/TemplateLibraryOverviewCard.jsx`
- `src/features/templates/components/TemplateLibrarySection.jsx`
- `src/features/templates/components/TemplateActionMenu.jsx`
- `src/features/templates/components/RecurringTemplateSettingsCard.jsx`

Shared usage confirmed:

- uses `SearchFilterQuickAddHeader`
- uses `LogSectionCard`
- uses `OverviewCard`
- uses `MiniStatCard`
- uses `FoodEntryRow`
- uses `ActionMenu`
- uses `BottomComposer`
- uses `MealComposerForm`
- uses `FoodIconPickerField`

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | `RecurringTemplateSettingsCard` owns local card sections, mode buttons, labels, and field group styling. | Before Profile/Projection/settings redesign copies this pattern, extract shared settings-card and segmented-toggle primitives. |
| P2 | Meals overview neutral utility icon treatment is applied through CSS variables on `MiniStatCard`. | Accept now. If this repeats, add a formal `utility` variant to `MiniStatCard`. |
| P2 | Template disabled row wrapper is local in `TemplateLibrarySection`. | Accept as a feature-specific state; do not duplicate elsewhere without shared disabled row support. |
| P2 | Auto-log settings are feature-specific and close to business logic. | Keep visual changes small and avoid logic changes. |

Mobile readiness status: **Good, with watch item**

- composer, search, row, and action menu behavior are shared
- recurring settings content may be dense on small screens; if adjusted, fix inside `RecurringTemplateSettingsCard` or shared future settings primitives, not the composer shell

Strict protection:

Do not change auto-log business logic, template persistence, food icon registry, or macro calculations during visual cleanup.

## More menu

Status: **Complete / polish-only**

Main files reviewed:

- `src/features/more/MoreOverlay.jsx`
- `src/features/more/MoreOverlay.module.css`

Shared usage confirmed:

- uses shared `ScrollDownIndicator`
- reads centralized theme/accent state
- updates root theme/accent via shared UI store flow
- mounted as overlay rather than full page

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | More menu row/preference row styling is local to `MoreOverlay`. | Accept for now. When Profile/settings redesign starts, extract a shared settings/action-list primitive if the same row pattern is needed. |
| P2 | Accent chip previews use literal preview colors. | Accept because they are previews of selectable tokens. If accent count grows, drive previews from a shared accent metadata helper. |
| P2 | Premium/simulator crown color uses a literal gold in JSX. | Consider tokenizing to `--premium` if this pattern appears in another completed screen. |

Mobile readiness status: **Good**

- overlay uses viewport/safe-area placement
- drag edge/hit area are easy to use
- current screen remains visible behind overlay
- scroll indicator is shared

Strict protection:

Do not revert More to a full page or desktop dropdown. Do not make theme/accent styling local to More.

## Shared composers and food/macro UI

Status: **Complete / maintain**

Main files reviewed:

- `src/components/ui/BottomComposer.*`
- `src/components/ui/ComposerFoodSummary.*`
- `src/components/ui/MealComposerForm.*`
- `src/components/ui/FoodIconPickerField.*`
- `src/components/ui/FoodEntryRow.*`
- `src/components/ui/FoodEntryDetailsPopup.*`
- `src/components/ui/MacroSplitPreview.*`
- `src/lib/ui/macroSplit.js`

Findings:

| Severity | Finding | Recommendation |
|---|---|---|
| P0 | Prevent macro split drift from returning. | Any future macro preview/detail surface must use `MacroSplitPreview` or a shared successor. |
| P1 | Composer content can still pass custom surface variables for feature-specific empty/summary states. | Keep only when content-specific. Do not let screen CSS override composer shell behavior. |
| P1 | Food icon picker uses `BottomComposer` internally and should stay shared. | Do not create feature-local icon pickers. |
| P2 | `FoodEntryRow` now has sophisticated tap-vs-drag behavior. | Treat it as shared interaction logic; do not fork it for one screen. |

Mobile readiness status: **Good and critical**

- drag handles and larger hit areas belong in shared shells
- accidental click suppression after drag belongs in shared row/shell components
- internal scroll and footer containment belong in `BottomComposer`

## Cross-scope token/color audit notes

Status: **Mostly good with watch items**

Good:

- app accents are centralized with `data-accent`
- macro colors are centralized
- danger/success/warning tokens exist
- meal category colors are centralized
- More theme/accent controls use shared state

Watch items:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | Several dashboard chart/hero helper files still include token fallback colors. | Accept as fallbacks for now. If these helpers become shared chart primitives, move fallback ownership to shared chart tokens/helpers. |
| P2 | CSS uses `rgba()` and `#000` in shadows/masks/mixes. | Accept for shadows/masks. Do not treat these as active semantic colors. |
| P2 | More accent chip previews are literals. | Accept as previews. Consider accent metadata helper only if accent management grows. |

## Cross-scope typography audit notes

Status: **Improving but not final**

Good:

- shared components own many recurring row/card/menu/button labels
- food rows, mini stats, buttons, search, and composer shells carry their own typography

Watch items:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | Today hero/guidance typography remains local. | Accept while Today-only. Extract shared hero/guidance typography only if reused in future completed screens. |
| P1 | Onboarding question typography is local to onboarding system. | Accept inside onboarding. Do not copy into Profile/Projection. |
| P1 | Recurring settings form labels/buttons are local. | Extract a shared settings form/segmented toggle primitive before reusing in Profile/Projection. |


### History initial redesign audit

Current source of truth:

- `src/features/history/HistoryScreen.jsx`
- `src/features/history/HistoryScreen.module.css`
- `src/features/history/components/HistoryResultsDayCard.jsx`
- `src/features/history/components/HistoryResultsDayCard.module.css`
- `src/features/history/components/HistoryAdjustmentEditor.jsx`
- `src/features/history/components/HistoryAdjustmentEditor.module.css`

Status: **Initial redesign complete / user review pending**

Good:

- Range filtering remains owned by shared `DateRangeControls`.
- Summary stats use shared `OverviewCard` and `MiniStatCard`.
- Expanded food entries use shared `FoodEntryRow`.
- Adjustment entry actions use shared `ActionMenu` / `AsyncIconActionButton`.
- Adjustment editor uses shared `BottomComposer`, `ComposerActionBar`, `FormField`, and `MacroSplitPreview`.
- History day-card styling moved out of global CSS and into the History module.
- Results and expanded entries keep internal mobile scroll containment.

Watch items:

| Severity | Finding | Recommendation |
|---|---|---|
| P1 | History day-card header/macro scroller is screen-local. | Accept for now. Promote only if another completed screen needs date + count + macro chip summary cards. |
| P1 | History overview mini-stat treatment uses local CSS variables. | Accept for now. If reused by Insights, create a named analytics/overview stat variant. |
| P2 | History adjustment composer is History-specific but uses shared primitives. | Keep local calculation/copy. Do not fork composer shell or macro preview. |

Strict rule:

Do not move History adjustment math or loading into UI styling work. Future History polish must preserve existing range, sort, premium gating, expansion, deletion, and adjustment flows.

## Recommended next refactor queue

### P0 — Fix before expanding completed screens

No new P0 implementation bug was found in completed scope after the macro split fix. The main P0 rule is preventive: do not let macro split, food row, composer, or search UI fork again.

### P1 — Next focused maintainability passes

1. **Mobile readiness regression pass**
   - Candidate scope: Onboarding, Today, Quick Log, Meals, More, History, shared composers, shared food rows.
   - Trigger: before starting Insights/Profile/Projection redesign.
   - Goal: verify touch targets, keyboard behavior, safe areas, internal scroll, and tap-vs-drag behavior on real mobile-sized viewports.

2. **Settings/action-list primitive**
   - Candidate source: More menu rows and preference rows.
   - Trigger: Profile/settings redesign.
   - Goal: avoid copying More row styling into Profile.

3. **Settings card + segmented control primitive**
   - Candidate source: `RecurringTemplateSettingsCard`.
   - Trigger: Profile or Projection needs similar settings controls.
   - Goal: avoid multiple local segmented-toggle/card field systems.

4. **Today hero metric primitive**
   - Candidate source: `TodaySummaryHeroCard`.
   - Trigger: another completed screen needs similar ring/metric hero UI.
   - Goal: avoid duplicated Recharts ring/metric layout.

5. **MiniStat utility variant**
   - Candidate source: Meals overview neutral stat icons.
   - Trigger: another completed screen needs neutral utility stats.
   - Goal: replace CSS variable overrides with a named shared variant.

### P2 — Watch only

- Onboarding DateSelect/PrecisionSlider custom controls.
- More accent preview literals.
- dashboard chart fallback colors.
- screen-specific section ordering and spacing.

## Strict out-of-scope reminder

Do not audit or redesign these as completed screens yet:

- Insights
- Profile
- Projection simulator

When those phases start, begin with `implementation-plan.md` and `redesign-standards.md`, then audit actual implementation before coding.
