## SHARED-CAMERA-CONTROLS-SIZING-01 — shared camera control stylesheet migration — 2026-06-23

Removed after verified import/search cleanup:

- `src/features/assisted-entry/MealScannerComposer.module.css`

Search/verification notes:

- `rg "MealScannerComposer.module.css" src tests scripts package.json vite.config.js firebase.json vercel.json` returned no active source/config/test references.
- Meal Scanner camera controls now live in `src/components/ui/CameraComposerView.module.css` and are consumed through `src/components/ui/CameraComposerView.jsx`.
- Current camera ownership remains `src/components/ui/CameraComposerView.jsx` over `src/components/ui/InAppCameraPanel.jsx`.

# Deleted files

The following files were removed after repository-wide import/search verification confirmed they had no consumers:

- `src/features/dashboard/components/hero/CaloriesHeroCard.jsx`
- `src/components/ui/EntrySectionCard.jsx`

The following dead global CSS selectors were removed after repository-wide class usage verification confirmed they had no consumers:

- `.fm-entry-section-shell`
- `.fm-entry-section-eyebrow`
- `.fm-entry-section-card`
- `.fm-entry-section-card--disabled`
- `.fm-entry-section-divider`
- `.fm-entry-section-body`
- `.fm-entry-section-body--spacious`
- `.fm-entry-section-title-wrap`

## Redesign documentation consolidation — 2026-05-22

The following historical redesign documents were removed from `docs/redesign` after the user requested that the folder keep only active screen-redesign planning/status/audit documentation:

- `docs/redesign/burned-calorie-estimator.md`
- `docs/redesign/food-icons.md`
- `docs/redesign/redesign-execution-prompt.md`
- `docs/redesign/repo-implementation-audit-2026-05-07.md`
- `docs/redesign/requirements.md`

Active redesign documents after consolidation:

- `docs/redesign/implementation-plan.md`
- `docs/redesign/redesign-standards.md`
- `docs/redesign/status.md`
- `docs/redesign/completed-screens-shared-ui-audit.md`

Search/verification notes:

- `grep -R "docs/redesign/<filename>" -n . --exclude-dir=node_modules --exclude-dir=.git` found no active imports or runtime references to the removed markdown files.
- The removed files were documentation-only and were not referenced by package scripts, source code, tests, Firebase config, or build tooling.
- Active design status, standards, and completed-screen shared UI audit information are now consolidated into the active documents listed above.

## Redesign audit correction — 2026-05-22

Removed the incorrectly broad audit file:

- `docs/redesign/screen-redesign-shared-ui-audit.md`

Reason:

- It treated History, Insights, Profile, and Projection as part of the completed redesign audit even though the only completed/current redesigned scope is Onboarding, Today, Quick Log, Meals, More menu, and shared composers/food/macro UI.

Replacement:

- `docs/redesign/completed-screens-shared-ui-audit.md`

The replacement audit is based on `docs/redesign/implementation-plan.md` and `docs/redesign/redesign-standards.md`, and explicitly excludes History, Insights, Profile, Projection, public pages, and utility screens until their redesign phases begin.

## Redesign mobile/icon registry standards update — 2026-05-22

No files were deleted in this pass. The active redesign docs were updated to prioritize mobile readiness as the first completed-screen audit gate and to record `src/components/ui/appIcons.js` as the completed-scope icon registry.

## History redesign cleanup — 2026-05-22

The following stale global History selectors were removed after the History redesign moved day-card presentation into CSS modules and shared log-section components:

- `.fm-history-day-card`
- `.fm-history-day-card__header`
- `.fm-history-day-card__header-content`
- `.fm-history-day-card__topline`
- `.fm-history-day-card__macro-scroller`
- `.fm-history-day-card__expand-icon`
- `.fm-history-day-card__expanded`
- `.fm-history-day-card__entries`
- `.fm-history-day-card__entries--scrollable`
- `.history-filter-chip`
- `.history-sort-button`
- global `.fitmacros-scroll-reveal` overrides that were only supporting the old History scroll treatment

Reason:

- History day-card styling now lives in `src/features/history/components/HistoryResultsDayCard.module.css`.
- History results scroll containment now lives in `src/features/history/HistoryScreen.module.css`.
- Expanded entries use shared `FoodEntryRow` and shared log-section food row classes.
- Repository search confirmed no remaining source references to the removed global class names.

## Shared UI hardening cleanup — 2026-05-26

The following stale CSS modules were removed after repository-wide import/search verification confirmed they had no active consumers:

- `src/features/insights/components/InsightsTrendMetricCards.module.css`
- `src/features/dashboard/components/TodayGuidanceCard.module.css`

Reason:

- Insights chart footer mini-label cards now use `src/components/ui/ChartMetricFooter.jsx` and chart constants from `src/components/ui/chartMetricConfig.js`.
- Today guidance uses `src/components/ui/GuidanceSummaryCard.jsx`; the local Today stylesheet was no longer imported.

## Phase D shared field hardening cleanup — 2026-05-30

The following local CSS module was removed after repository-wide import/search verification confirmed it no longer had an active consumer:

- `src/features/projection/components/ProjectionBodyGoalSection.module.css`

Reason:

- Projection reference metric fields now use the shared locked-field/read-only control contract from `src/components/ui/sharedFieldStyles.js` and global shared form control styles.
- The removed CSS module only contained the previous local `.compactLockedControl` styling and was no longer imported after the shared contract migration.

## Simulator chart-first redesign cleanup — 2026-05-30

The following stale Projection components were removed after repository-wide import/search verification confirmed they no longer had active consumers:

- `src/features/projection/components/ProjectionResultSection.jsx`
- `src/features/projection/components/ProjectionResultSection.module.css`
- `src/features/projection/components/ProjectionQuickActionsSection.jsx`
- `src/features/projection/components/ProjectionQuickActionsSection.module.css`

Reason:

- Simulator now starts with the shared Recharts `ProjectionChartCard` instead of a separate projection hero/result card.
- Profile and Adaptive quick actions now live inside the `Influences` configuration subsection, and the date-target action was removed from the main configuration flow.

## Simulator configuration correction cleanup — 2026-05-31

- `src/components/ui/CompactRulerSlider.jsx` — removed after Simulator influences switched to the shared normal range slider control.
- `src/components/ui/CompactRulerSlider.module.css` — stale stylesheet for the removed compact ruler control.

## POST-ARCH-04 — audit remediation cleanup — 2026-06-05

Removed after verified import/search cleanup:

- `src/components/ui/GlobalFeedbackLayer.module.css`
- `src/components/system/NetworkStatusBanner.module.css`
- `src/components/ui/DragScrollRegion.jsx`
- `src/components/ui/DropdownSectionHeader.jsx`
- `src/components/ui/DropdownSectionHeader.module.css`
- `src/components/ui/IconActionGroup.jsx`
- `src/components/ui/IconActionGroup.module.css`
- `src/components/ui/InlineActionGroup.jsx`
- `src/components/ui/DateRangeControls.jsx`
- `src/components/ui/DateRangeControls.module.css`
- `src/components/ui/FieldGrid.jsx`
- `src/components/ui/Tabs.jsx`
- `src/components/ui/Tabs.module.css`
- `src/components/ui/SummaryStatCard.jsx`
- `src/components/ui/SummaryStatCard.module.css`
- `src/features/projection/components/ProjectionStickySummary.jsx`
- `src/features/projection/components/ProjectionStickySummary.module.css`
- `src/components/ui/analyticsSurfacePrimitives.js`
- `src/lib/firebase/dailyLogs/dailyLogRepoCore.js`

## BILLING-02 — Paddle-only billing cleanup — 2026-06-10

Removed legacy card-processor client files after Paddle became the only active web/PWA billing provider:

- `src/lib/firebase/stripeBilling.js`
- `src/lib/hooks/useStripeSuccessPoller.js`
- `src/lib/hooks/useStripeSuccessPoller.test.jsx`

Search/verification notes:

- Active source, functions, scripts, service worker, package manifests, and Vercel config no longer reference the removed provider.
- Historical changelog/audit references may remain as history only and must not be treated as current implementation.
## PUBLIC-14 — public button duplicate removal — 2026-06-13

- `src/components/layout/public/PublicButton.jsx`
- `src/features/public/components/layout/PublicButton.jsx`

Reason:

- Public pages now use `src/components/ui/Button.jsx` directly with public variants, so the separate public button wrapper no longer owns behavior or styling.


## ADMIN-18 — client auto-log writer cleanup — 2026-06-17

Removed after verified import/search cleanup:

- `src/lib/firebase/dailyLogs/dailyLogAutoLog.js`
- `src/stores/autoLog.integration.test.js`

Search/verification notes:

- Active source no longer references `reconcileAutoLogs`, `reconcileAutoLogEntries`, `buildAutoLogEntryWritePayload`, `listAutoLogSlotsForDayRange`, `saveUserAutoLogState`, `autoLogReconciling`, `autoLogMaintenanceQueued`, or `lastAutoLogReconciled*`.
- Server-owned auto-log maintenance remains in Firebase Functions through `scheduledAutoLogBackfill`, `adminPreviewAutoBackfill`, and `adminRunAutoBackfill`.
## ASSISTED-CAMERA-DEAD-SHIM-CLEANUP-01 — assisted camera shim cleanup — 2026-06-23

Removed after verified import/search cleanup:

- `src/features/assisted-entry/ScannerCameraPanel.jsx`
- `src/features/assisted-entry/ScannerCameraPanel.module.css`
- `src/features/assisted-entry/NativeScannerCaptureInputs.jsx`

Search/verification notes:

- `rg "ScannerCameraPanel" src tests scripts package.json vite.config.js firebase.json vercel.json` returned no active source/config/test references.
- `rg "NativeScannerCaptureInputs" src tests scripts package.json vite.config.js firebase.json vercel.json` returned no active source/config/test references.
- Historical changelog/docs mentions may remain as history only and are not active implementation references.
- Current camera ownership is `src/components/ui/CameraComposerView.jsx` over `src/components/ui/InAppCameraPanel.jsx`.

## IMAGE-UTILITY-CONSOLIDATION-01 — split image optimizer cleanup — 2026-06-23

The following split image utility files were removed after all active image processing moved into `src/lib/images/imageUtility.js`:

- `src/lib/images/optimizeFoodImage.js`
- `src/lib/images/optimizeFoodScanImage.js`
- `src/lib/images/optimizeImageForWeb.js`
- `src/lib/images/optimizeProfileImage.js`

Reason:

- fitmacros should have one in-app image utility owner for food images, scanner images, profile images, object URL creation, and camera frame capture helpers.
- Active imports now point to `src/lib/images/imageUtility.js`.
- Meal images still use Firebase Storage plus Firestore metadata; profile images still use optimized embedded profile data URLs.

Verification:

- Repository-wide import search found no active imports of the removed optimizer file paths.
- Targeted image utility, food image repo, scanner capture, profile photo, Meal Image picker, and camera fallback tests passed after consolidation.
