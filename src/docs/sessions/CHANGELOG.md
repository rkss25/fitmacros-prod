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

2026-03-29 — Firebase auth iframe header fix
- Fixed staging and mobile Google sign-in regression caused by applying X-Frame-Options: DENY to Firebase auth helper routes.
- Updated vercel.json to exclude /__/auth/* from the DENY frame header while keeping the security headers on the rest of the app.
- Root cause confirmed from console: Firebase popup flow could not load the same-origin auth helper iframe and fell through to auth/popup-closed-by-user.
- Next: verify Google sign-in on staging desktop, iPhone Safari, and Android Chrome after redeploy.
