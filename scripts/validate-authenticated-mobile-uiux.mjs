import fs from 'node:fs';

// The approved 2026-09-24 redesign replaces the former mobile-only layouts.
// Check shared ownership and retained capability boundaries, not obsolete JSX labels.
function requireSource(path, markers) {
  const source = fs.readFileSync(path, 'utf8');
  for (const marker of markers) if (!source.includes(marker)) throw new Error(`${path} must retain ${JSON.stringify(marker)}`);
  return source;
}
requireSource('src/navigation/protected/experienceNavigation.ts', ["label: 'Today'", "label: 'Food'", "label: 'Progress'", "label: 'You'", "'/history'", "'/meals'", "'/projection-simulator'", "'/premium'"]);
requireSource('src/navigation/protected/NativeProtectedStack.tsx', ['<ExperienceFrame', '<ExperienceSettings', 'headerShown: false', 'gestureEnabled: true']);
requireSource('src/navigation/protected/NativeProtectedTabs.tsx', ['headerShown: false', 'tabBar={() => null}', 'lazy: true']);
requireSource('src/features/protected/universal/ExperienceFrame.tsx', ['useSafeAreaInsets', 'experienceSections.map', 'current.pages.map', 'accessibilityRole="tab"', 'maxWidth: 560']);
requireSource('src/features/protected/universal/ExperienceSettings.tsx', ['useIsAdmin', 'savePreferences', 'DeleteAccountFlow', 'session.logout', 'setTheme', 'setAccent']);
requireSource('src/features/dashboard/native/DashboardNativeScreen.tsx', ['<TodaySurface', 'buildTodayGuidanceModel', 'buildDashboardMealCategoryGroups']);
const screens = [
 ['quick-log/native/QuickLogNativeScreen.tsx', 'quick-log/universal/FoodLogScreen'],
 ['templates/native/FoodLibraryNativeScreen.tsx', 'templates/universal/SavedMealsScreen'],
 ['history/native/HistoryNativeScreen.tsx', 'history/universal/JournalScreen'],
 ['insights/native/InsightsNativeScreen.tsx', 'insights/universal/ProgressScreen'],
 ['projection/native/ProjectionSimulatorNativeScreen.tsx', 'projection/universal/PlanningScreen'],
 ['profile/native/ProfileNativeScreen.tsx', 'profile/universal/YouScreen'],
 ['native/screens/PremiumNativeScreen.tsx', 'premium/universal/PremiumScreen'],
 ['native/screens/FeedbackNativeScreen.tsx', 'feedback/universal/FeedbackScreen'],
 ['native/screens/NotificationsNativeScreen.tsx', 'notifications/universal/NotificationsScreen'],
];
for (const [entry, shared] of screens) {
  requireSource(`src/features/${entry}`, [shared.split('/').at(-1)]);
  const file = ['.tsx', '.jsx'].map(ext => `src/features/${shared}${ext}`).find(path => fs.existsSync(path));
  if (!file) throw new Error(`Missing shared screen ${shared}`);
  const source = requireSource(file, ["from 'react-native'"]);
  if (/window\.innerWidth|useWindowDimensions|@media/.test(source)) throw new Error(`${file} must not choose a different product structure by viewport.`);
}
requireSource('src/features/quick-log/useFoodLogController.js', ['buildCuratedFoodLogPayload', 'isEligibleRecentEntry', 'isTemplatePremiumLocked', 'logFromTemplate']);
requireSource('src/features/templates/useSavedMealsController.js', ['buildTemplateMutationInput', 'reserveUsageQuota', 'hasAutoLogAccess', 'buildRecurringPayloadFromForm', 'getDevicePreferenceStorage']);
requireSource('src/features/templates/lib/recurringTemplateConfig.js', ['scheduledMinuteOfDay', 'daysOfWeek', 'startDate', 'endDate']);
requireSource('src/features/history/lib/useHistoryScreenController.js', ['hasUnlimitedHistory', 'hasAdjustmentAccess', 'saveDayAdjustment', 'removeDayEntry']);
requireSource('src/features/insights/universal/ProgressScreen.jsx', ['buildInsightsAnalysisModel', 'buildInsightsTrendCards', 'loadWeightLogs', 'loadProgramPhases']);
requireSource('src/features/projection/universal/PlanningScreen.jsx', ['useProjectionScenarioController', 'exportGate.allowed', 'exportProjectionReportToPdf']);
requireSource('src/features/profile/useProfileController.js', ['infoDirty', 'macroDirty', 'saveTarget', 'recordBrainStrategyReview', 'reserveUsageQuota']);
requireSource('src/features/premium/universal/useBillingExperience.native.ts', ['purchasePackage', 'restorePurchases', 'refreshBillingSnapshot', 'priceString']);
requireSource('src/features/feedback/universal/FeedbackScreen.jsx', ['validateFeedbackSubmission', 'turnstileToken', 'preparePickedAttachments']);
requireSource('src/features/assisted-entry/universal/ScannerSurface.tsx', ['buildMealFormFromScannerResult', '<Sheet', 'onConfirm', 'onRetake']);
for (const path of ['BarcodeScannerComposer.jsx', 'MealScannerComposer.jsx', 'native/BarcodeScannerNativeComposer.tsx', 'native/MealScannerNativeComposer.tsx']) requireSource(`src/features/assisted-entry/${path}`, ['<ScannerSurface']);
console.log('Shared authenticated UI source ownership and retained capability checks: PASS.');
console.log('Source evidence only; provider/device/visual acceptance remains separate.');
