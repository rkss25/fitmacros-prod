# fitmacros verified recovery ledger

This document exists to confirm which approved changes are present in code right now, not just in status summaries.

## Verified runtime baseline
- Root test run currently passes: 77/77 test files, 362/362 tests
- Lint passes
- Build passes
- SEO validation passes
- Dev server boots

## Verified Phase 2 code artifacts in current repo

### Shared public/stabilization extractions
- `src/features/public/components/layout/PublicDocumentShell.jsx`
- `src/features/public/ArticleDetailScreen.jsx`
- `src/features/public/InfoPageScreen.jsx`

### More screen thinning
- `src/features/more/components/MoreMenuRow.jsx`
- `src/features/more/components/MoreMenuSection.jsx`
- `src/features/more/lib/moreMenuConfig.jsx`

### History screen thinning
- `src/features/history/components/HistoryResultsDayCard.jsx`
- `src/features/history/components/HistoryAdjustmentEditor.jsx`

### Dashboard screen thinning
- `src/features/dashboard/components/DashboardEntriesSection.jsx`

### Profile screen thinning
- `src/features/profile/components/ProfileStickySummary.jsx`
- `src/features/profile/components/ProfileOnboardingBaselineCard.jsx`

### Meals / Food Library thinning
- `src/features/templates/components/TemplateLibraryOverviewCard.jsx`
- `src/features/templates/components/TemplateLibrarySection.jsx`

### Store thinning
- `src/stores/dailyLogStore.readActions.js`
- `src/stores/dailyLogStore.writeActions.js`
- `src/stores/templateStore.readActions.js`
- `src/stores/templateStore.writeActions.js`
- `src/stores/billingStore.helpers.js`
- `src/stores/billingStore.actions.js`
- `src/stores/onboardingStore.helpers.js`
- `src/stores/onboardingStore.actions.js`
- `src/stores/uiStore.helpers.js`
- `src/stores/uiStore.navigationActions.js`
- `src/stores/uiStore.preferencesActions.js`
- `src/stores/uiStore.feedbackActions.js`

### Navigation stabilization
- `src/features/public/AboutScreen.jsx`
- `src/app/PublicRouter.jsx`
- `src/features/more/MoreScreen.jsx`

These files verify that the Phase 2 work is present in code, even when the checklist drifted.

## Verified Phase 3 code artifacts in current repo
- `src/components/ui/EntrySectionCard.jsx`
- `src/styles/globals.css`
- `src/components/ui/FoodEntryRow.jsx`
- `src/features/dashboard/components/DashboardEntriesSection.jsx`
- `src/features/history/components/HistoryResultsDayCard.jsx`
- `src/features/quick-log/components/QuickLogEntrySection.jsx`
- `src/features/templates/FoodLibraryScreen.jsx`
- `src/features/public/LandingScreen.jsx`

These files verify that the shared-layout/CSS-backed migration stream also still exists in the current repo and was reclassified to Phase 3, not rolled back.

## Recovery note
When the checklist or changelog loses bullets, use this ledger plus the actual files above as the source of truth for what is already landed.
