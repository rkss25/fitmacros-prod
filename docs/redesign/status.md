# fitmacros redesign status

_Last updated: 2026-05-22_

## Purpose

This folder now tracks only the active screen redesign status and shared UI audit work.

Older handoff, one-off implementation, food-icon rollout, and experiment notes were removed from `docs/redesign` so future redesign sessions do not confuse historical implementation notes with the current screen-redesign source of truth.

## Redesign objective

The redesign is not just visual polish. The main product goal is to make fitmacros easier to maintain by moving repeated UI, typography, color, spacing, modal, food-row, macro, chart, and control treatments into shared components and centralized CSS tokens.

The macro split ring mismatch between the composer and food details was the exact kind of drift this redesign is intended to prevent. Future work should prioritize shared UI ownership over local screen-specific styling.

## Current status summary

| Area | Status | Current source of truth | Notes |
|---|---|---|---|
| Global theme/accent tokens | Mostly complete | `src/styles/tokens.css`, `src/lib/hooks/useAnalyticsContext.js`, `src/stores/uiStore.*` | Theme supports system/dark/light. Accent supports green/blue/pink. Further changes should stay token-driven. |
| App shell/top nav/bottom nav | Complete | `src/components/layout/*` | More opens from top-left menu. Meals replaces More in bottom nav. |
| More overlay | Complete / polish-only | `src/features/more/MoreOverlay.jsx`, `MoreOverlay.module.css` | Overlay, profile name, adaptive placement, drag edge, theme/accent rows are implemented. |
| Shared composer system | Complete / maintain | `src/components/ui/BottomComposer.jsx`, `BottomComposer.module.css` | Used by Quick Add, History Adjustment, Meals create/edit, Set Icon, consent preferences. Preserve this shared layer. |
| Shared scroll indicator | Complete | `src/components/ui/ScrollDownIndicator.*` | Composer, onboarding, and More use the same indicator. Styling belongs in the shared component. |
| Shared food row/details | Complete / maintain | `src/components/ui/FoodEntryRow.*`, `FoodEntryDetailsPopup.*` | Food row drag-to-reveal and details popup are shared. Avoid screen-specific food row forks. |
| Shared macro split preview | Complete / maintain | `src/components/ui/MacroSplitPreview.*`, `src/lib/ui/macroSplit.js` | Composer and food details now share macro split UI and tokenized macro colors. |
| Onboarding | Mostly complete | `src/features/profile/onboarding/*` | Visual foundation exists. Some controls are still highly custom but acceptable unless reused elsewhere. |
| Today | Mostly complete | `src/features/dashboard/*`, shared UI components | Hero, guidance, meal cards, food rows, and macro display are visually updated. Some hero/chart primitives remain local. |
| Quick Log | Mostly complete | `src/features/quick-log/*`, shared food/search/composer components | Favorites, curated foods, templates, and food rows use shared components. |
| Meals | Mostly complete | `src/features/templates/*`, shared food/search/composer/action components | Overview utility icons are neutral. Template row/list patterns are shared with Quick Log. |
| History | Mostly complete | `src/features/history/*`, shared date range/food/composer components | Uses shared row and composer. Day-card layout remains feature-local. |
| Insights | Partially complete | `src/features/insights/*`, shared analytics primitives | Still has local chart/card color configuration and should be audited before broad visual changes. |
| Profile | Partially complete | `src/features/profile/*` | Existing profile sections are functional but still have local layout/sticky summary treatments. |
| Projection simulator | Pending redesign | `src/features/projection/*` | Keep out of small cleanup/polish unless explicitly requested. |
| Public pages | Separate track | `src/features/public/*`, `src/components/layout/Public*` | Public-page typography/design should stay separate from authenticated redesign unless requested. |
| Premium/account/delete/notifications | Pending / utility screens | Feature folders | Do not redesign opportunistically. |

## Completed redesign decisions to preserve

- Use lowercase `fitmacros` branding.
- Keep the current app shell pattern: fixed top/bottom navigation and scrolling content between them.
- Keep More as an overlay, not a full navigation page.
- Keep More profile greeting based on `profile.preferredName` first.
- Keep theme and accent controls inside the More menu list, after Delete Account and before Sign out.
- Keep app accents centralized and controlled by `data-accent` tokens.
- Keep macro colors centralized through `--macro-calories`, `--macro-protein`, `--macro-carbs`, and `--macro-fat`.
- Keep food row rendering shared through `FoodEntryRow`.
- Keep food details and composer macro display shared through `MacroSplitPreview`.
- Keep composer modal behavior shared through `BottomComposer`.
- Keep row action icon behavior shared through existing icon/action primitives.
- Keep overview utility/stat icons neutral when they are not semantic category/macro indicators.

## Current active redesign priorities

1. **Shared UI audit follow-up** — review the gaps documented in `screen-redesign-shared-ui-audit.md` before continuing new screen redesigns.
2. **Insights shared chart primitives** — move repeated chart tone/tooltip/grid configuration to shared chart helpers before changing chart visuals.
3. **Today hero primitive extraction** — consider extracting reusable hero metric/ring primitives only after the current Today layout is stable.
4. **Profile and Projection redesign** — treat as future screen redesign phases, not small polish tasks.
5. **Typography/token cleanup** — continue moving repeated font/spacing/color decisions into shared tokens/components.

## Documentation policy for this folder

Keep this folder lean.

Allowed active docs:

- `status.md`
- `screen-redesign-shared-ui-audit.md`

Do not recreate separate historical batch, one-off implementation, or handoff documents inside `docs/redesign`. If a future task needs a temporary implementation note, put it in the normal session handoff/changelog location instead of expanding this folder again.
