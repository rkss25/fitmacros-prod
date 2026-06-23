## SHARED-CAMERA-CONTROLS-SIZING-01 — meal scanner local camera stylesheet cleanup — 2026-06-23

The following file was removed after shared camera-control ownership moved into `CameraComposerView`:

- `src/features/assisted-entry/MealScannerComposer.module.css`

Reason:

- Meal Scan no longer owns separate camera overlay/zoom/capture stylesheet rules.
- The reusable zoom, capture, retake, and fallback camera controls now live in `src/components/ui/CameraComposerView.jsx` and `src/components/ui/CameraComposerView.module.css` so Meal Scan, Set Meal Image, and Profile Image use the same complete camera-mode control layer.

Verification:

- Active source, tests, scripts, package manifests, Vite config, Firebase config, and Vercel config were searched for `MealScannerComposer.module.css`.
- No active imports or config references remained after the shared camera-control migration.
- No scanner provider, Gemini flow, barcode flow, quota, Firestore rule, Storage rule, or index behavior was removed.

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

## Simulator configuration correction cleanup — 2026-05-31

The following shared compact ruler files were removed after the Simulator influence controls were corrected to normal range sliders:

- `src/components/ui/CompactRulerSlider.jsx`
- `src/components/ui/CompactRulerSlider.module.css`

Reason:

- The compact ruler treatment was rejected for Simulator configuration because it did not match the completed Profile-style form language.
- Simulator influences now use the shared `src/components/ui/RangeSlider.jsx` control instead.

## POST-ARCH-04 — audit remediation cleanup — 2026-06-05

The following files were removed after POST-ARCH-03 import/search verification confirmed they were unused or obsolete:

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

Preserved intentionally:

- `src/components/ui/InlineNotice.jsx` — still valid for non-system/form-adjacent notices.
- `src/lib/firebase/privateContract.js` — used by Firestore rules tests.
- `src/styles/screenTypography.js` — used by typography guardrails.
- `src/app/routes.config.js` — used by app routing and SEO validation.

## BILLING-02 — Paddle-only billing cleanup — 2026-06-10

The following legacy billing files were removed after the billing provider decision moved fitmacros to Paddle-only web/PWA billing:

- `src/lib/firebase/stripeBilling.js`
- `src/lib/hooks/useStripeSuccessPoller.js`
- `src/lib/hooks/useStripeSuccessPoller.test.jsx`

Reason:

- Stripe is no longer a viable live payment path for the current business setup.
- Keeping old checkout, portal, return-poller, and webhook code made entitlement behavior ambiguous and allowed stale non-Paddle premium records to keep test users tagged as Premium.
- Paddle now owns checkout, customer portal, webhooks, and active premium entitlement sync.
## PUBLIC-14 — public button duplicate removal — 2026-06-13

- `src/components/layout/public/PublicButton.jsx`
- `src/features/public/components/layout/PublicButton.jsx`

Reason:

- Public pages now use `src/components/ui/Button.jsx` directly with public variants, so the separate public button wrapper no longer owns behavior or styling.


## ADMIN-18 — client auto-log writer cleanup — 2026-06-17

The following client-side recurring auto-log/backfill files were removed after auto-log creation moved to server-owned Firebase Functions:

- `src/lib/firebase/dailyLogs/dailyLogAutoLog.js`
- `src/stores/autoLog.integration.test.js`

Reason:

- The client should no longer own recurring auto-log reconciliation or backfill writes.
- Scheduled Firebase Functions and Admin manual dry-run/run endpoints now own premium auto-log maintenance.
- Keeping the old client writer/no-op compatibility test made ownership ambiguous and increased overlap/regression risk.
## ASSISTED-CAMERA-DEAD-SHIM-CLEANUP-01 — assisted camera shim cleanup — 2026-06-23

The following files were removed after repository-wide source/config/test verification confirmed they had no active consumers:

- `src/features/assisted-entry/ScannerCameraPanel.jsx`
- `src/features/assisted-entry/ScannerCameraPanel.module.css`
- `src/features/assisted-entry/NativeScannerCaptureInputs.jsx`

Reason:

- `ScannerCameraPanel.jsx` had become an unused one-line alias to the shared `InAppCameraPanel` after camera ownership moved to `CameraComposerView`.
- `ScannerCameraPanel.module.css` was a stale stylesheet for the removed shim.
- `NativeScannerCaptureInputs.jsx` was a stale native file-input camera fallback from earlier scanner phases; active assisted-entry flows now use the shared in-app camera experience.

Verification:

- Active source, tests, scripts, package manifests, Vite config, Firebase config, and Vercel config were searched for `ScannerCameraPanel` and `NativeScannerCaptureInputs`.
- Only historical changelog/documentation references remained.
- No runtime route, composer, scanner, profile, template, or test imports were removed.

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
