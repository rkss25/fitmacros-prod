# Deleted files

- `src/features/history/components/HistoryOverviewCard.module.css` — replaced by shared `src/components/ui/OverviewSection.module.css`.
- `src/features/insights/components/InsightsTrendMetricCards.module.css` — replaced by shared chart/footer primitives and shared dashboard chart card styling.
- `src/features/dashboard/components/TodayGuidanceCard.module.css` — stale duplicate guidance-card stylesheet; Today guidance renders through shared `GuidanceSummaryCard`.
- `src/components/layout/screenLayout.js` — replaced by shared `src/components/layout/ScreenScaffold.module.css` CSS ownership classes.
- `src/features/insights/InsightsScreen.module.css` — became empty after Insights migrated to shared screen scaffold classes.
- `src/features/projection/components/ProjectionBodyGoalSection.module.css` — removed after Projection reference metrics migrated to the shared locked-field/read-only control contract.
- `src/features/projection/components/ProjectionResultSection.jsx` — removed after Simulator moved to a chart-first layout.
- `src/features/projection/components/ProjectionResultSection.module.css` — stale stylesheet for the removed Simulator result hero.
- `src/features/projection/components/ProjectionQuickActionsSection.jsx` — replaced by compact Profile/Adaptive actions inside `ProjectionPlanningSection`.
- `src/features/projection/components/ProjectionQuickActionsSection.module.css` — stale stylesheet for the removed quick-actions wrapper.
