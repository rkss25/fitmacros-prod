# fitmacros redesign standards

_Last updated: 2026-05-22_

## Purpose

These standards define how fitmacros screen redesign work must be evaluated, extended, and accepted.

The redesign goal is not just to make screens prettier. The goal is to make the app easier to maintain, stronger on mobile, and visually consistent by building from shared UI/components, centralized tokens, and the design language already approved in completed screens.

## Completed-screen baseline

Only these areas are the approved design-language baseline today:

- Onboarding
- Today
- Quick Log
- Meals
- More menu
- Shared composers
- Shared food and macro UI

History, Insights, Profile, Projection simulator, and public pages are not completed redesigned screens yet.

## Mandatory redesign workflow for a new screen

A future screen redesign must follow this order. Skipping these steps is not allowed.

### Step 1 — Read the implementation plan and completed-screen audit

Before coding, the implementer must read:

- `docs/redesign/implementation-plan.md`
- `docs/redesign/completed-screens-shared-ui-audit.md`
- `docs/redesign/redesign-standards.md`

### Step 2 — Build a visual-language map from completed screens

Before designing the new screen, map each required UI pattern to an approved completed-screen pattern.

Required mapping categories:

- screen shell and top spacing
- section spacing and card rhythm
- toolbar/filter treatment
- summary/metric treatment
- row/list treatment
- macro/food treatment
- empty/loading/error state treatment
- action button placement
- modal/composer behavior
- mobile scroll and touch behavior
- icon source, size, stroke, and color role
- typography role

If no completed pattern exists, document why a new local pattern is needed.

### Step 3 — Choose shared components first

The screen must reuse existing shared components where they match the product purpose. If a new pattern repeats an existing concept, extend the shared component or create a new shared primitive before making local screen CSS.

### Step 4 — Keep screen CSS as composition only

Screen CSS may own layout and section ordering. It must not recreate reusable card, button, input, food row, macro ring, menu row, composer, or toolbar styling.

### Step 5 — Validate mobile first

A screen is not complete until it works on phone-sized viewports with touch, internal scroll, keyboard changes, and safe areas.

### Step 6 — User approval gates completion

A screen is not considered complete just because implementation and tests pass. It is complete only after the user accepts that it matches the approved design language.

## Visual-language continuity standard

A redesigned screen must feel like it came from the same product as the completed screens.

Rules:

- Do not introduce a new card system if `Card`, `OverviewCard`, `LogSectionCard`, `MiniStatCard`, or another shared shell already fits.
- Do not introduce a new row/list density if `FoodEntryRow`, `ActionMenu`, More rows, or existing log-section rows already define the rhythm.
- Do not create new typography sizes for a role that already exists.
- Do not introduce a new color family for decorative UI unless it is tokenized and intentionally role-based.
- Do not use a different mobile scroll model from completed screens unless the product interaction is genuinely different.
- Do not make a pending screen look more visually experimental than the already-approved completed screens.

A redesign that is structurally clean but visually disconnected is not acceptable.

## Ownership hierarchy

### 1. `src/styles/tokens.css`

Owns app-wide reusable visual decisions:

- theme colors
- accent colors
- macro colors
- semantic colors
- meal category colors
- text colors
- surfaces
- borders
- shadows
- radii
- spacing roles where applicable
- typography roles where applicable

Rules:

- A completed screen should not invent a local green, blue, macro color, danger color, or surface color.
- New color roles should be added as tokens before they are used in multiple places.
- Hardcoded color fallbacks are acceptable only as compatibility fallbacks inside tokenized expressions; they should not become the active design language.

### 2. Shared layout components

Own app shell and viewport behavior:

- fixed top/bottom nav behavior
- safe-area handling
- page frame spacing
- modal/sheet positioning
- overlay scroll containment
- keyboard/viewport stability

Rules:

- Mobile/viewport fixes belong in shared shells first.
- Do not solve the same modal/sheet problem separately per screen.

### 3. Shared UI primitives

Own reusable interaction and presentation patterns:

- `Button`
- `IconButton`
- `AsyncIconActionButton`
- `SearchField`
- `SearchFilterQuickAddHeader`
- `ScrollDownIndicator`
- `BottomComposer`
- `ActionMenu`
- `MiniStatCard`
- `LogSectionCard`
- `OverviewCard`
- `ChoiceCard`
- `AnalysisStateChip`
- `ToastNotice`

Rules:

- If a primitive exists, completed screens should use it instead of recreating it.
- Primitive CSS should own hover, focus, active, selected, disabled, loading, and completed states.
- Screens may pass content, callbacks, ARIA labels, and CSS variables for legitimate dynamic values.

### 3a. Shared icon registry

`src/components/ui/appIcons.js` owns approved Lucide icon choices.

Rules:

- App source files should import icons from `appIcons`, not directly from `lucide-react`.
- Icon entries should use semantic product names, such as `appIcons.more.theme`, `appIcons.dashboard.eaten`, and `appIcons.templates.weeklyEdits`.
- The registry owns icon identity only.
- Icon size, stroke width, and color belong to the consuming shared component or token system.
- Do not change visible icons while doing registry cleanup unless the user explicitly approves the identity change.
- Duplicate icons should be judged visually and semantically. Intentional reuse is acceptable for identical actions, but different concepts in the same surface should not share confusingly similar icons.

### 4. Feature shared components

Own repeated product-specific patterns:

- `FoodEntryRow`
- `FoodEntryDetailsPopup`
- `MacroSplitPreview`
- `MealComposerForm`
- `ComposerFoodSummary`
- `FoodIconPickerField`
- `TemplateLibrarySection`

Rules:

- Repeated food UI must use the shared food components.
- Repeated macro split/ring display must use a shared macro component or shared chart primitive.
- Repeated composer forms must use `MealComposerForm` and `BottomComposer` unless a new shared form primitive is approved.

### 5. Screen CSS modules

Own only local composition:

- screen section ordering
- grid/stack layout
- local spacing between sections
- responsive composition
- screen-specific empty copy placement

Rules:

- Screen CSS should not own reusable card/button/input/menu/row styles.
- Screen CSS should not own color systems.
- Screen CSS should not duplicate a shared component's internal layout.

## Promotion rule

A pattern should usually be promoted to shared UI when at least one of these is true:

1. It appears in two approved redesigned screens.
2. The user has explicitly said it should be shared.
3. It is a mobile shell behavior such as internal scrolling, drag, safe-area, keyboard stability, or hit-area sizing.
4. It is a food/macro/composer pattern that will predictably appear across Today, Quick Log, Meals, and History.
5. A previous drift bug occurred because the same visual concept was implemented twice.

Do not over-generalize a pattern that exists in only one screen unless it is clearly a future shared primitive.

## Typography standard

Typography must be role-based.

Repeated roles should be shared through tokens or shared component classes:

- page title
- section title
- card title
- row label
- row metadata
- metric label
- metric value
- helper text
- menu label
- micro/eyebrow label
- button label

Rules:

- Completed screens should not create new one-off font sizes for existing roles.
- Typography changes should usually happen in shared components or tokens.
- Screen CSS can adjust local layout, but should not redefine a reusable role.

## Color standard

Color must be role-based.

Active app color roles:

- accent: selected/active/highlight/personalization
- macro: calories/protein/carbs/fat
- semantic: success/warning/danger/failure
- meal category: breakfast/lunch/dinner/snack
- neutral: text, muted text, surfaces, borders, utility icons

Rules:

- Utility/stat icons should be neutral unless they carry category or semantic meaning.
- Macro colors should be used only for macro/calorie meaning.
- Accent colors should be used for selection, active states, highlights, and personalized emphasis.
- Danger/failure colors should be reserved for destructive/error states.
- Meal category colors should be limited to meal identity.

## Mobile readiness standard

Completed screens must be usable on real phone viewports and touch devices. Mobile readiness is the first redesign completion gate because fitmacros is expected to have many mobile users.

Required standards:

- visible small handles may have larger invisible hit areas
- draggable/scrollable surfaces must not fight page scrolling
- modal/sheet header and footer areas must remain visible when content overflows
- internal scroll belongs inside the shared modal/sheet body
- mobile input font sizes should avoid browser zoom
- safe-area variables must be respected near viewport edges
- virtual keyboard changes must not permanently shrink shared composer shells
- tap vs drag behavior must suppress accidental clicks after a drag
- icon-only controls that are visually small must still have normal touch-sized hit areas
- screen-to-screen navigation feedback should be instant for active controls, especially bottom nav icons
- hover/focus styling must not create sticky states on touch devices

## Accessibility and interaction standard

Rules:

- Icon-only buttons need accessible labels.
- Focus-visible state must exist for keyboard users.
- Hover-only affordances cannot be the only way to operate a control.
- Persistent selected state must be visually distinct from hover/focus state.
- Shared action components should own loading/success/error feedback.
- Do not create sticky hover/focus backgrounds for controls that should return to neutral after use.

## Inline style standard

JSX inline styles are allowed for dynamic values only, such as:

- chart percentages
- ring progress
- CSS variables generated from data
- measured drag/scroll state
- runtime ARIA-driven positioning

Inline styles should not be used for static colors, typography, spacing, or reusable surface treatment.

## Audit severity labels

Use these labels in redesign audits:

- **P0** — likely to break functionality, mobile usability, accessibility, or shared source-of-truth ownership.
- **P1** — high-value maintainability/mobile gap that should be fixed before expanding redesign work.
- **P2** — acceptable local implementation for now, but must not be copied elsewhere.
- **P3** — optional polish or documentation-only observation.

## Failed-redesign learning

A redesign attempt can fail even if it improves code structure. The History redesign attempt showed that structure alone is not enough.

Future redesigns must prove visual continuity by showing how each major screen section maps to completed-screen patterns before implementation. If a screen introduces a visibly different rhythm, density, card language, or row system, it must be considered a design-standard failure unless explicitly approved.

## Shared UI hardening standard — 2026-05-26

The following shared ownership rules are now enforced for completed-screen cleanup:

- Overview cards must use `OverviewSection` and must be collapsible/dropdown sections.
- Overview mini-card icons are accent-colored by shared UI. `OverviewSection` must set the mini-card icon color to `var(--accent)`, and screen-specific `iconTone`/macro/calorie overrides must not be passed through overview item config.
- Chart footer mini-label cards must use `ChartMetricFooter`; chart header status pills must not be confused with footer mini-label cards.
- Shared chart axis, grid, cursor, and tick-count constants belong in `chartMetricConfig`.
- Count labels that behave like section/count pills should use `CountPill` instead of local pill markup.
- Composer/editor/settings subsections should use `ComposerSectionCard` instead of repeating local `sectionCard` / `sectionHeader` CSS.
- Form subsection cards should use `FormSubsectionCard` instead of feature-local copies.
- Summary stat cards that are reusable outside one screen should use shared UI primitives.
- Approved screen appearance must be preserved during these migrations unless a specific visual correction is requested.
- Food rows must display the selected food icon through shared `FoodEntryRow` using `FoodIconBadge`; individual screens must pass existing `foodIconId`/category data instead of rendering their own food-row icon treatment. The visible row icon must use the bare icon presentation with no nested card surface, border, or background so it inherits the row surface. When no food icon is selected and the row falls back to the meal/category icon, that fallback icon must render muted in the food row so it reads as a neutral placeholder rather than a chosen icon.

- Chart y-axis labels and horizontal guide lines must come from the same shared tick list so every visible axis level has a matching guide line, including the 0 baseline. Completed-screen charts must force all four shared y-axis ticks to render unless a chart has a specific approved exception.


## Insights chart model standard — 2026-05-26

Insights trend charts must render from brain/view-model chart models rather than screen-local calculations. The screen/component layer may choose presentation details such as colors and chart scaling, but metric averages, macro split summaries, adherence percentages, target values, and footer values must be prepared by the engine/view-model boundary.

Current Insights chart sequence:

1. Calorie Trend
2. Macro Intake Trend
3. Macro Split Trend
4. Macro Adherence
5. Consistency & Adherence
6. Final placeholder chart for the next approved metric

The `Macro Split Trend` chart is the stacked macro calorie-contribution chart and its footer represents average split across logged days. The `Macro Intake Trend` chart is the grams-based macro chart and compares protein/carbs/fat intake against the active macro targets using dashed target lines.


## 2026-05-27 Insights chart update
- Insights trend charts now use text-only chart headers without repeated title icons.
- `Macro Trend` is the grams-based macro intake chart with protein/carbs/fat trend lines and dashed target lines.
- `Macro Split Trend` remains the stacked macro calorie-contribution chart.
- `Weight Analysis` replaces the empty placeholder and compares calorie intake against estimated TDEE burn.
- Trend-card calculations remain owned by the engine/view-model boundary; screen components only render prepared chart models.


## 2026-05-27 Weight Analysis refinement
- Calorie Trend dashed target line uses the calorie chart color.
- Weight Analysis is now an energy-balance chart showing daily deficit/surplus rather than another intake-vs-burn chart.
- Weight Analysis footer exposes average balance, projected kg/week, and deficit/surplus/neutral status from the engine chart model.
- Positive/negative chart axes must use the shared diverging tick helper so zero-balance charts stay consistent.


## 2026-05-27 phase-aware daily context
- Daily log summaries now support `contextSnapshot.targetSnapshot` and `contextSnapshot.physiologySnapshot` for future phase-aware Insights calculations.
- Target persistence includes `effectiveFromDayKey` so target documents and active target projections carry a day-level effective date.
- Insights charts must prefer per-day snapshots for calorie targets, macro targets, adherence, consistency, and TDEE/weight impact calculations.
- Dashed target lines in Insights may be series lines when the target changes across the selected range.
- Firestore rules validate the daily context snapshot shape and target effective date fields.


## 2026-05-27 Onboarding save compatibility
- Phase-aware target saves should write `effectiveFromDayKey` from the client.
- Firestore rules tolerate missing `effectiveFromDayKey` during mobile/PWA cache transition so onboarding is not blocked by stale bundles.
- New data remains phase-aware because current target and daily context writes include the effective day key.


## Shared chart UI standard — 2026-05-28
- Reusable chart structure belongs in `src/components/ui/charts`, not in feature-specific Dashboard or Insights folders.
- Feature screens may provide prepared chart models, colors, tooltip copy, and series definitions, but shared chart primitives must own card framing, chart body sizing, axis/grid setup, target/reference line helpers, and tooltip shell styling.
- Insights chart components must not import Dashboard chart CSS or Dashboard hero primitives for shared chart layout.
- Future chart work should extend the shared chart frame before adding screen-local chart scaffolding.


## 2026-05-28 Phase 1.2 brain daily-context standard
- Phase-aware target/TDEE resolution is owned by `src/core/engine/dailyContext/dailyContext.js`.
- Screens and feature-specific components must not recalculate daily target/TDEE fallback rules.
- Behavior, Insights, History, Projection, and future weight-analysis work should use the shared resolver for:
  - day target snapshot resolution,
  - day TDEE snapshot resolution,
  - logged-day normalization,
  - average target values across logged days,
  - target-series values for changing program phases,
  - snapshot coverage diagnostics.
- UI/view-model layers may decorate engine output, but daily target/TDEE context math belongs in the engine.


## 2026-05-28 P1.3 persisted weight log model
- Weight history is now persisted under `users/{uid}/weight_logs/{dayId}`.
- Profile current-weight saves are the first minimal entry point and create/update today's weight log.
- Core engine selectors now pass saved weight logs into `weightHistory` by default.
- Weight Analysis and progress/adaptive work should prefer saved weight logs over estimated calorie-balance-only conclusions when enough entries exist.
- Future UI work may add a dedicated weight logging/editing surface, but the data model foundation is now in place.


## 2026-05-28 P1.4 feature import cleanup
- Reusable chart theme values live under `src/components/ui/charts`.
- Reusable profile option constants live under `src/domain`.
- Public layout primitives live under `src/components/layout/public`.
- More contextual screen composition is app-owned rather than feature-owned.
- Feature folders should not import reusable shared UI/domain constants from other feature folders.
- Current inventory after this pass: zero feature-to-feature imports under `src/features/**`.


## 2026-05-28 P2.1 module responsibility split
- `dailyLogRepo.js` is now a compatibility facade over responsibility-owned daily log Firebase modules.
- Daily log reads, manual writes, adjustments, auto-log, and deletes have separate module entry points.
- `projection.js` is now a compatibility facade over responsibility-owned projection modules.
- Projection scenario state, macro planning, reports, target-date logic, and simulation outputs have separate module entry points.
- This pass preserves public APIs and behavior while creating safer boundaries for future deeper internal extraction.


## 2026-05-28 P2.1B split continuation
- The current split work was completed before starting the next PDF phase.
- Daily log Firebase implementations now live in responsibility-owned modules instead of a single large core file.
- The obsolete `dailyLogRepoCore.js` compatibility facade was removed during POST-ARCH-04 after the split daily-log repositories became the only active import paths.
- Projection constants and utility helpers were extracted from `projectionCore.js` into shared projection modules.
- The approved food icon asset set is preserved from the latest verified package.


## 2026-05-28 P2.2 shared Dialog/Sheet primitives
- Shared overlay primitives now live under `src/components/ui/overlays`.
- `DialogOverlay` owns portal rendering, Escape close behavior, backdrop close behavior, optional body-scroll lock, optional focus trap, and shared overlay layering.
- `SheetOverlay` is introduced as the sheet-facing primitive wrapper for future migrations.
- `CustomRangeModal` and `GoPremiumModal` now use the shared primitive without changing approved visuals.
- BottomComposer remains untouched in this pass; future overlay migrations should be incremental and preserve approved mobile behavior.


## 2026-05-28 P2.2 complete overlay ownership
- Major overlay surfaces now use shared primitives:
  - `CustomRangeModal` uses `DialogOverlay`.
  - `GoPremiumModal` uses `DialogOverlay`.
  - `MoreOverlay` uses `DialogOverlay`.
  - `ProjectionDetailedReportOverlay` uses `DialogOverlay`.
  - `BottomComposer` uses `SheetOverlay` for shared root/backdrop/portal layering.
- `BottomComposer` still owns its approved sheet geometry, keyboard handling, drag resize/close, focus trap, and composer-specific mobile behavior.
- New overlay work should start from `src/components/ui/overlays` rather than creating one-off portal/backdrop/Escape implementations.


## 2026-05-28 P2.3 shared screen scaffold CSS ownership
- Shared screen-level layout ownership now lives in `src/components/layout/ScreenScaffold.module.css`.
- Feature screens should use shared scaffold classes for page padding, section gaps, sticky toolbar panels, and sticky search stacks instead of re-declaring those styles in screen CSS modules.
- Dashboard, History, Insights, Quick Log, Profile, Projection, Food Library/Templates, Notifications, and Premium now consume the shared scaffold where applicable.
- `screenLayout.js` was removed after the remaining inline style-object consumers moved to CSS modules.
- Future CSS ownership work should continue migrating repeated local styling into shared components/classes without changing approved visuals.


## 2026-05-28 P3.1 ProgramPhase foundation
- Program phases are now modeled as first-class domain records with `cut`, `maintenance`, `gain`, and `recomp` phase types.
- Program phases persist under `users/{uid}/program_phases/{phaseId}`.
- Target saves create/update a matching active program phase in the background.
- Core engine output now exposes `programPhase.active`, `programPhase.phases`, and `programPhase.hasActivePhase`.
- Future guidance/projection work should use the ProgramPhase resolver rather than inferring lifter seasons only from daily targets or weight trend.


## 2026-05-28 P3.1 stabilization
- ProgramPhase persistence now preserves `createdAt` on updates to satisfy Firestore rules.
- ProgramPhase security contract coverage was added.
- Firestore rules coverage was added for owner-only program phase create/update and invalid/non-owner rejection.
- ProgramPhase remains a foundation/data-model layer; no phase-management UI or guidance behavior redesign was added in this stabilization pass.
