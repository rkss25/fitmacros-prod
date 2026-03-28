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
