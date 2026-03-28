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


2026-03-29 — Composer scroll-lock bleed fix
- Tightened shared BottomComposer scroll locking for mobile so background content no longer moves while scrolling inside the composer body.
- Updated src/components/ui/BottomComposer.jsx only.
- Scroll lock now freezes body position, preserves scroll offset on close, and keeps composer content as the only vertical scroll surface.
- Next: validate on iOS Safari and Android Chrome that long composer forms scroll internally without page drift.

2026-03-29 — BottomComposer scroll containment hardening
- Source of truth reset to the user-provided BottomComposer.jsx from the current conversation.
- Preserved the approved mobile composer session/nav-hiding logic and existing layout/presentation behavior.
- Updated src/components/ui/BottomComposer.jsx only to harden scroll containment: body lock now preserves scroll position and touch/wheel gestures are prevented from chaining into the page behind the composer.
- Next: validate on mobile that composer body scrolls normally while the background remains fully fixed.

2026-03-29 — Composer scroll lock + calorie field refinement
- Reused the existing BottomComposer and tightened its mobile lock so app scroll containers outside the composer are also frozen while the sheet is open.
- Updated `src/components/ui/BottomComposer.jsx`, `src/components/ui/MealComposerForm.jsx`, `src/features/quick-log/components/QuickAddComposer.jsx`, `src/features/history/HistoryScreen.jsx`, and `src/docs/sessions/CHANGELOG.md`.
- Quick Add calories now keep the existing macro-driven auto-fill unless the user manually overrides, and the recommended kcal hint now sits directly below the Calories field.
- History Adjustment calories now also preserve manual overrides until cleared, and the recommended kcal hint now sits directly below the Calories field instead of below the summary card.
- Next: validate mobile composer scroll containment on iOS Safari/Android Chrome and retest both Quick Add and Adjustment composer layouts for compactness.
