2026-03-29 — Composer background scroll lock

Phase: On-demand UI / UX refinement

Completed
- Locked background page scrolling while the shared BottomComposer is open.
- Kept the composer body itself scrollable so long forms still move normally inside the sheet or modal.
- Preserved the existing shared mobile composer lifecycle so this applies consistently across Quick Log add, Meals add, Meals auto-log, and History adjustment.

Files changed
- src/components/ui/BottomComposer.jsx
- src/docs/sessions/CHANGELOG.md

Decisions
- Kept the scroll lock in the shared BottomComposer lifecycle instead of AppShell or individual screens so overlay behavior stays centralized and architecture-safe.
- Applied the lock for any open composer instance while preserving internal composer scrolling with overscroll containment.

Next session
- Validate on staging mobile that background content no longer scrolls while any composer is open, composer body scrolling remains smooth, and page position is unchanged after close.

2026-03-29 — Mobile composer chrome suppression

Phase: On-demand UI / UX refinement

Completed
- Hid TopNav and BottomNav while shared bottom composers are active on touch devices.
- Wired composer-open state through the shared uiStore so AppShell and ContentFrame can reclaim the full mobile viewport.
- Expanded BottomComposer mobile sheet height so long forms can start at the top of the available viewport instead of sitting underneath persistent app chrome.

Files changed
- src/components/layout/AppShell.jsx
- src/components/layout/BottomNav.jsx
- src/components/layout/ContentFrame.jsx
- src/components/layout/TopNav.jsx
- src/components/ui/BottomComposer.jsx
- src/stores/uiStore.js
- src/stores/uiStore.selectors.js
- src/docs/sessions/CHANGELOG.md

Decisions
- Kept the behavior in the shared BottomComposer layer so Quick Log add, Meals add, Meals auto-log, and History adjustment all inherit the same mobile chrome suppression without parallel implementations.
- Limited the behavior to touch-device bottom-sheet presentation only, leaving centered desktop composers unchanged.

Next session
- Validate on staging mobile that every touched composer opens with the form top visible, the nav chrome stays hidden for the full composer lifecycle, and normal shell chrome returns immediately on close.

2026-03-28 — Adjustment composer follow-up
- Fixed Adjustment title/date placement to use title format Adjustment (<date>)
- Removed body date row
- Moved Recommended kcal below Entry to add and left-aligned it
- Narrow change only: src/features/history/components/HistoryAdjustmentForm.jsx

- 2026-03-28 — Food details popup compact-width refinement
  - Updated `src/components/ui/FoodEntryRow.jsx`, `src/components/ui/LogInfoPopup.jsx`, `src/components/ui/MacroSplitPreview.jsx`, and added `src/lib/ui/macroSplit.js`.
  - Food details popup now renders exactly four content rows under the label: food name, category + servings, stacked macro bar, and one-line kcal/macro summary.
  - Popup width now auto-sizes to content with a compact max width, long food names truncate at 100 characters, and the stacked bar follows popup width.
  - Extracted shared macro split calculation helpers so popup summary and composer macro split can reuse the same logic.
  - Next: validate Food details popup behavior against very long names and narrow viewport edge cases in staging.
