import fs from 'node:fs';
function includes(path, markers) {
  const source = fs.readFileSync(path, 'utf8');
  for (const marker of markers) if (!source.includes(marker)) throw new Error(`${path} must retain ${JSON.stringify(marker)}`);
  return source;
}
const shell = includes('src/features/protected/universal/AuthenticatedWebShell.web.tsx', ['<AuthenticatedTheme', '<ExperienceFrame', '<ExperienceSettings', 'ExpoProtectedNavigationProvider', 'ScreenCrashBoundary', 'ContentFrame', 'data-authenticated-runtime="expo-router"']);
if (/<TopNav|<BottomNav|<MoreOverlay/.test(shell)) throw new Error('Web must use the same navigation presentation as native.');
const routes = [
 ['(tabs)/quick-log', 'FoodLogScreen'], ['(tabs)/meals', 'SavedMealsScreen'], ['(tabs)/history', 'JournalScreen'], ['(tabs)/insights', 'ProgressScreen'],
 ['projection-simulator', 'PlanningScreen'], ['profile', 'YouScreen'], ['premium', 'PremiumScreen'], ['notifications', 'NotificationsScreen'], ['feedback', 'FeedbackScreen'],
];
for (const [route, screen] of routes) includes(`src/app/(protected)/${route}.web.tsx`, [screen]);
includes('src/app/(protected)/(tabs)/today.web.tsx', ['<DashboardScreen', 'router.navigate']);
includes('src/features/dashboard/DashboardScreen.jsx', ['<TodaySurface', 'buildTodayGuidanceModel', 'buildDashboardMealCategoryGroups']);
includes('src/features/protected/universal/ExperiencePrimitives.tsx', ["from 'react-native'", 'maxWidth: 560', '<Modal', 'KeyboardAvoidingView', 'accessibilityLabel']);
includes('src/features/premium/universal/useBillingExperience.web.js', ['createPremiumPortalSession', 'handleStartCheckout', 'checkoutDisabled']);
includes('src/features/feedback/universal/feedbackPlatform.web.js', ['serializePublicSubmissionAttachments', 'submitFeedback']);
includes('src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx', ['children']);
console.log('Web/PWA shared authenticated presentation ownership: PASS.');
console.log('One navigation model and shared React Native screens at all widths. This is source evidence, not screenshot or device validation.');
