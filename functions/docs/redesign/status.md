# fitmacros redesign status

_Last updated: 2026-05-22_

## Purpose

This folder tracks the active authenticated screen redesign plan, standards, status, and completed-screen shared UI audit.

The redesign is focused on maintainability and mobile readiness first. Visual polish matters, but it must be achieved by extending the already-approved design language from completed screens instead of inventing a new language per screen.

## Active docs in this folder

- `implementation-plan.md` — canonical phased redesign plan, screen boundaries, and mandatory process for future screen redesigns.
- `redesign-standards.md` — strict standards for mobile readiness, shared UI ownership, tokens, typography, icon ownership, and visual-language continuity.
- `completed-screens-shared-ui-audit.md` — audit of only completed redesigned scope, plus the approved visual-language inventory that future screens must follow.
- `status.md` — this current status summary.

## Completed / approved redesigned scope

Only the following areas are currently approved redesigned scope:

| Area | Status | Current ownership notes |
|---|---|---|
| Onboarding | Complete / polish-only | Uses onboarding layout, shared buttons/icon buttons, shared choice card, shared scroll indicator, tokenized accent/macro colors. Date/ruler controls remain onboarding-local unless reused. |
| Today | Complete / polish-only | Uses shared food rows, log cards, async actions, tokenized macro colors. Hero/guidance presentation remains Today-local and should define rhythm for future summary screens, not be blindly copied. |
| Quick Log | Complete / polish-only | Uses shared search/filter header, log cards, food rows, async add buttons, shared composer/form. |
| Meals | Complete / polish-only | Uses shared search/filter header, log cards, food rows, action menu, mini stats, shared composer/form/icon picker. Utility mini-stat icons are neutral. |
| More menu | Complete / polish-only | Overlay, preferred name, adaptive placement, drag edge, theme/accent rows, icon registry usage, and shared scroll indicator are implemented. |
| Shared composers | Complete / maintain | `BottomComposer` owns modal/sheet sizing, drag, viewport containment, internal scroll, and scroll indicator usage. |
| Shared food/macro UI | Complete / maintain | `FoodEntryRow`, `FoodEntryDetailsPopup`, `MacroSplitPreview`, and `macroSplit` tokenized colors are the current source of truth. |

## Not completed / not approved yet

The following areas must not be treated as completed redesigned screens:

| Area | Status | Notes |
|---|---|---|
| History | Redesign pass delivered / user review pending | Reworked against completed-screen patterns: shared range controls, OverviewCard/MiniStatCard, LogSectionCard, FoodEntryRow, BottomComposer, appIcons, and internal scroll containment. Do not mark accepted complete until user approves the visual result. |
| Insights | Pending redesign | Needs future shared chart/card/guidance primitives before visual changes expand. |
| Profile | Pending redesign | Functional profile sections exist, but full settings/form redesign is not complete. |
| Projection simulator | Pending redesign | Keep calculation logic isolated; future redesign should focus on shared forms/cards/results. |
| Public pages | Separate track | Not part of authenticated completed-screen audit unless requested. |

## Current strict priorities

1. **Mobile readiness is the first completion gate.** Touch reliability, keyboard stability, scroll containment, safe-area behavior, and hit targets are not optional polish.
2. **Visual-language continuity is mandatory.** A new screen must look like it belongs to the completed app, not like a fresh unrelated redesign.
3. **Shared UI ownership comes before screen-local styling.** If a pattern already exists in a completed screen, reuse or extend the shared component before creating local CSS.
4. **Do not audit or redesign Insights, Profile, or Projection as completed screens yet.**
5. **History must remain under user review until the visual result is explicitly approved.**
6. Keep icons, color, typography, modal, food row, macro, composer, and mobile behavior centralized.

## Recently resolved drift examples

- Composer macro split and food details macro split now share `MacroSplitPreview` and tokenized macro colors.
- More overlay uses viewport/safe-area placement consistently instead of behaving like a desktop dropdown.
- Food rows use shared drag-to-reveal behavior, show the selected bare food icon from `FoodEntryRow`, render category fallback icons muted when no food icon was selected, keep the food-name trigger free from press-shift effects, and stay within the approved shared row layout.
- Scroll-down indicator styling is owned by the shared `ScrollDownIndicator`.
- Lucide icons route through `src/components/ui/appIcons.js`, making icon replacement/deduping easier without screen-level Lucide imports.
- Composer drag/resize/scroll containment is owned by `BottomComposer`.

## Documentation rule

Keep `docs/redesign` lean and active. Do not add historical batch notes, one-off prompts, or stale handoff reports here.

If future work needs temporary implementation notes, keep them in the normal session/changelog area instead of expanding this folder.

## 2026-05-26 shared UI hardening status

A no-redesign cleanup pass moved repeated completed-screen UI primitives out of screen-specific files and into shared UI ownership:

- Overview cards now use `OverviewSection` as a true dropdown/collapsible section.
- Overview mini-card icons use the current accent color from the shared overview/mini-card layer; screen-level data-color overrides are blocked for overview items.
- Chart footer mini-label cards are owned by shared `ChartMetricFooter`.
- Shared chart-axis rhythm/config lives in `chartMetricConfig`.
- Shared `CountPill`, `ComposerSectionCard`, and `FormSubsectionCard` own repeated UI primitives that previously existed in feature CSS; the unused `SummaryStatCard`/projection sticky-summary prototype was removed during POST-ARCH-04 cleanup.
- More > Accent keeps fixed option order while shifting only the local accent strip so the selected color is visible.

This was a cleanup/refactor pass, not a new visual redesign pass.

- Insights charts use shared four-point y-axis labels with matching horizontal guide lines, including the 0 baseline.
- Insights trend charts now render from engine-built chart models: Calorie Trend, Macro Intake Trend, Macro Split Trend, Macro Adherence, Consistency & Adherence, and a final empty placeholder chart.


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


## 2026-05-28 Shared chart foundation
- Insights trend charts no longer import Dashboard-specific chart primitives or `DashboardHeroCards.module.css`.
- Product-level chart card/frame primitives now live in `src/components/ui/charts`.
- The shared chart frame owns chart body height, Recharts scaffold, x/y axes, horizontal guide lines, target/reference lines, area/line helpers, and tooltip shell styling.
- This pass preserves approved chart visuals and does not change brain/data calculations.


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
