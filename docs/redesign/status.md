# fitmacros redesign status

_Last updated: 2026-05-22_

## Purpose

This folder tracks the active authenticated screen redesign plan, standards, current status, and completed-screen shared UI audit.

The redesign is focused on maintainability and mobile readiness. Visual polish is important, but the deeper goal is to make reusable UI live in shared components/tokens so future changes do not require fixing the same design in multiple places.

## Active docs in this folder

- `implementation-plan.md` — canonical phased redesign plan and screen completion boundaries.
- `redesign-standards.md` — strict maintainability/mobile/shared-UI standards used to audit completed screens.
- `completed-screens-shared-ui-audit.md` — current audit of only completed redesigned screens.
- `status.md` — this current status summary.

## Completed / current redesigned scope

Only the following areas are currently considered completed or active redesigned scope:

| Area | Status | Current ownership notes |
|---|---|---|
| Onboarding | Complete / polish-only | Uses onboarding layout, shared buttons/icon buttons, shared choice card, shared scroll indicator, tokenized colors. Date/ruler controls remain onboarding-local unless reused. |
| Today | Complete / polish-only | Uses shared food rows, log cards, async actions, tokenized macro colors. Hero/guidance presentation remains Today-local and should not be copied. |
| Quick Log | Complete / polish-only | Uses shared search/filter header, log cards, food rows, async add buttons, shared composer/form. |
| Meals | Complete / polish-only | Uses shared search/filter header, log cards, food rows, action menu, mini stats, shared composer/form/icon picker. Recurring settings card remains a local watch item. |
| More menu | Complete / polish-only | Overlay, preferred name, adaptive placement, drag edge, theme/accent rows, and shared scroll indicator are implemented. |
| Shared composers | Complete / maintain | `BottomComposer` owns modal/sheet sizing, drag, viewport containment, internal scroll, and scroll indicator usage. |
| Shared food/macro UI | Complete / maintain | `FoodEntryRow`, `FoodEntryDetailsPopup`, `MacroSplitPreview`, and `macroSplit` tokenized colors are the current source of truth. |

## Not completed yet

The following screens must not be treated as completed redesigns and must not be included in completed-screen audits yet:

| Area | Status | Notes |
|---|---|---|
| History | Initial redesign complete / user review | Now uses module-owned day card styling, shared food rows, shared composer shell, shared FormField inputs, shared date range controls, and internal mobile scroll containment. |
| Insights | Pending redesign | Needs future shared chart/card primitives before visual changes expand. |
| Profile | Pending redesign | Functional profile sections exist, but full settings/form redesign is not complete. |
| Projection simulator | Pending redesign | Keep calculation logic isolated; future redesign should focus on shared forms/cards/results. |
| Public pages | Separate track | Not part of authenticated completed-screen audit unless requested. |

## Current strict priorities

1. Treat mobile readiness as the first completion gate for completed screens. Touch reliability, keyboard stability, scroll containment, safe-area behavior, and hit targets are not optional polish.
2. Preserve the completed-screen shared UI source of truth.
3. Fix P0/P1 mobile or shared-ownership gaps from `completed-screens-shared-ui-audit.md` before starting new broad screen redesign work.
4. Do not audit or redesign Insights, Profile, or Projection as completed screens yet.
5. Keep icons, color, typography, modal, food row, macro, and composer behavior centralized.

## Recently resolved drift examples

- Composer macro split and food details macro split now share `MacroSplitPreview` and tokenized macro colors.
- More overlay uses viewport/safe-area placement consistently instead of behaving like a desktop dropdown.
- Food rows use shared drag-to-reveal behavior and stay within the approved two-row layout.
- Scroll-down indicator styling is owned by the shared `ScrollDownIndicator`.
- Completed-scope Lucide icons now route through `src/components/ui/appIcons.js` instead of direct screen-level Lucide imports, making icon replacement/deduping easier without changing UI output.
- History day cards now own their screen-specific composition in CSS modules instead of global history classes, while food rows and adjustment composer use shared primitives.
- Composer drag/resize/scroll containment is owned by `BottomComposer`.

## Documentation rule

Keep `docs/redesign` lean and active. Do not add historical batch notes, one-off prompts, or old handoff reports here.

If future work needs temporary implementation notes, keep them in the normal session/changelog area instead of expanding this folder.
