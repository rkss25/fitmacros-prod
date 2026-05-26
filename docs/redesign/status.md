# fitmacros redesign status

_Last updated: 2026-05-26_

## Purpose

This folder tracks the active authenticated screen redesign plan, standards, status, and completed-screen shared UI audit.

The redesign is focused on maintainability and mobile readiness first. Visual polish matters, but it must be achieved by extending the already-approved design language from completed screens instead of inventing a new language per screen.

## Active docs in this folder

- `implementation-plan.md` — canonical phased redesign plan, screen boundaries, and mandatory process for future screen redesigns.
- `redesign-standards.md` — strict standards for mobile readiness, shared UI ownership, tokens, typography, icon ownership, and visual-language continuity.
- `completed-screens-shared-ui-audit.md` — audit of only completed redesigned scope, plus the approved visual-language inventory that future screens must follow.
- `status.md` — this current status summary.


## Current shared UI cleanup status — 2026-05-26

The completed-screen cleanup pass moved repeated presentation rules into shared UI without changing the approved visual result:

- Overview mini-card icons are now governed by `OverviewSection` / `MiniStatCard`; completed-screen overview items should not pass data-color overrides for utility metrics like Avg Calories.
- Chart footer mini-label cards are owned by `ChartMetricFooter`; Today and Insights chart cards should not define local footer chip components.
- Repeated count pills are owned by `CountPill`; section headers, guidance summaries, and history day counts should not recreate local count-pill CSS.
- Repeated chart axis constants live in shared UI config; chart screens should use the shared four-tick rhythm rather than local `tickCount` values.
- More accent picker options remain in fixed order; selected-color visibility is handled by the accent strip scroll position only, not by reordering options or scrolling the whole More panel.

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
- Food rows use shared drag-to-reveal behavior and stay within the approved two-row layout.
- Scroll-down indicator styling is owned by the shared `ScrollDownIndicator`.
- Lucide icons route through `src/components/ui/appIcons.js`, making icon replacement/deduping easier without screen-level Lucide imports.
- Composer drag/resize/scroll containment is owned by `BottomComposer`.

## Documentation rule

Keep `docs/redesign` lean and active. Do not add historical batch notes, one-off prompts, or stale handoff reports here.

If future work needs temporary implementation notes, keep them in the normal session/changelog area instead of expanding this folder.
