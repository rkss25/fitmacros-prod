import fs from 'node:fs';

function read(path) {
  return fs.readFileSync(path, 'utf8');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function includes(path, tokens, label = path) {
  const source = read(path);
  for (const token of tokens) assert(source.includes(token), `${label} must include ${JSON.stringify(token)}`);
  return source;
}

const tokens = includes('src/design/tokens.ts', [
  'mobileLayoutTokens',
  'pageGutter: 18',
  'rowMinHeight: 48',
  'navigationTitle: 18',
  'screenHeading: 20',
  'rowDetail: 13',
  'tabLabel: 11',
  'iconTokens',
], 'UI-1 tokens');
assert(tokens.includes('page: 24'), 'UI-1 must preserve the legacy page token rather than globally rewriting existing screens.');

includes('src/design/themeModel.ts', [
  'groupSurface', 'raisedSurface', 'pressedSurface', 'selectedSurface', 'dangerSurface', 'disabledSurface', 'focusRing',
], 'UI-1 semantic theme');
includes('src/components/primitives/Card.tsx', ["'grouped'", "'emphasis'", "variant = 'default'"], 'UI-1 card compatibility');
includes('src/components/primitives/Button.tsx', ["case 'danger'"], 'UI-1 destructive action primitive');
includes('src/components/primitives/primitiveContracts.ts', [
  "'navigationTitle'", "'screenHeading'", "'sectionHeading'", "'rowTitle'", "'rowDetail'", "'metricPrimary'", "'metricSecondary'", "'tabLabel'",
], 'UI-1 typography contracts');

const navConfig = includes('src/navigation/protected/protectedNavigationConfig.js', [
  "label: 'Log'", "path: '/quick-log'", "icon: 'log'",
], 'UI-2 tab contract');
assert(!navConfig.includes("label: 'Quick Log', path: '/quick-log'"), 'Native tab label must use Log while preserving /quick-log.');
includes('src/navigation/protected/NativeProtectedTabs.tsx', ['tabBarIcon', 'NativeTabIcon', 'headerShown: true', 'headerRight: () => <NativeMoreMenu />'], 'UI-2 tab presentation');
includes('src/navigation/protected/NativeProtectedStack.tsx', ['<Stack.Screen name="(tabs)" options={{ headerShown: false', 'headerRight: () => <NativeMoreMenu />'], 'UI-2 single-header ownership');
includes('src/navigation/protected/NativeMoreMenu.tsx', ['presentationStyle="pageSheet"', '<GroupedSection', '<SettingsRow', '<Text variant="navigationTitle">Settings</Text>'], 'UI-2 settings architecture');

includes('src/features/native/components/NativeScreenComponents.tsx', [
  'GroupedSection', 'ListRow', 'SettingsRow', 'SegmentedControl', 'MetricStrip', 'MacroSummary', 'ContextualActionButton', 'NativeFoodEntryRow',
], 'UI-3 shared composition primitives');

const today = includes('src/features/dashboard/native/DashboardNativeScreen.tsx', [
  'buildDashboardMealCategoryGroups', 'buildTodayGuidanceModel', '<MacroSummary', 'ListFooterComponent={<View style={styles.footer}><AdPlacement placementKey="dashboardMain"',
], 'UI-4 Today');
assert(!today.includes('<NativeScreenHeader'), 'Today must not duplicate the tab header inside content.');

const log = includes('src/features/quick-log/native/QuickLogNativeScreen.tsx', [
  'Search foods, meals, or recent items', "title: 'Recent'", "title: 'Favorites'", "title: 'Saved meals'", 'Barcode Scan', 'Meal Scan', '>Manual<', 'logFromTemplate', 'logRecent',
], 'UI-5 Log hub');
assert(!log.includes('title="Quick Log"'), 'Native Log hub must not retain an in-content Quick Log screen header.');

const meals = includes('src/features/templates/native/FoodLibraryNativeScreen.tsx', [
  '<ListRow', '<ContextualActionButton', '<StatusBadge label="Auto-log"', 'New meal', 'Barcode Scan', 'Meal Scan',
], 'UI-6 Meals');
assert(!meals.includes('<NativeScreenHeader'), 'Meals must not duplicate the tab header inside content.');

const history = includes('src/features/history/native/HistoryNativeScreen.tsx', [
  '<SegmentedControl', "value: '7'", "value: '30'", "value: '90'", '<MetricStrip', '<ContextualActionButton', 'Adjust daily totals',
], 'UI-7 History');
assert(!history.includes('<NativeScreenHeader'), 'History must not duplicate the tab header inside content.');

const insights = includes('src/features/insights/native/InsightsNativeScreen.tsx', [
  '<SegmentedControl', "value: '7'", "value: '30'", "value: '90'", 'buildInsightsAnalysisModel', 'selectedTrendId', '<NativeInsightsTrendChart', 'title="Guidance"',
], 'UI-8 Insights');
assert(!insights.includes('<NativeScreenHeader'), 'Insights must not duplicate the tab header inside content.');

const projection = includes('src/features/projection/native/ProjectionSimulatorNativeScreen.tsx', [
  'controlsOpen', 'Projected weight', '<NativeProjectionChart', 'title="Scenario"', 'Reset to profile',
], 'UI-8 Projection');
assert(projection.indexOf('Projected weight') < projection.indexOf('title="Scenario"'), 'Projection result must precede dense scenario controls.');

const profile = includes('src/features/profile/native/ProfileNativeScreen.tsx', [
  'editingAccount', 'editingBody', 'editingTargets', 'title="Account"', 'title="Body & goal"', 'title="Nutrition targets"', 'title="Privacy"',
], 'UI-9 Profile');
assert(!profile.includes('<NativeScreenHeader'), 'Profile must rely on the pushed stack header.');

const notifications = includes('src/features/native/screens/NotificationsNativeScreen.tsx', [
  'title="Reminders"', 'title="Account alerts"', '<ListRow', 'Notification permission',
], 'UI-9 Notifications');
assert(!notifications.includes('<NativeScreenHeader'), 'Notifications must rely on the pushed stack header.');

const premium = includes('src/features/native/screens/PremiumNativeScreen.tsx', [
  'fitmacros Premium', 'What Premium unlocks', 'Choose a plan', 'Restore purchases',
], 'UI-9 Premium');
for (const forbidden of ['Entitlement source:', 'RevenueCat Test Store', 'backend entitlement remains authoritative', 'Native store billing configuration is incomplete']) {
  assert(!premium.includes(forbidden), `Premium customer UI must not include implementation/provider copy: ${forbidden}`);
}

includes('src/features/account/DeleteAccountNativeScreen.tsx', ["variant=\"danger\"", '7-day grace period', 'Delete permanently?'], 'UI-9 account deletion');

for (const path of [
  '.maestro/phase2m/authenticated/core-navigation.yaml',
  '.maestro/phase2m/authenticated/camera-permission.yaml',
  '.maestro/phase2m/authenticated/integrations.yaml',
]) {
  const source = read(path);
  assert(!source.includes('"Quick Log"'), `${path} must follow the approved visible native Log label.`);
}

console.log('Authenticated mobile UI/UX source validation passed.');
console.log('Verified UI-1 through UI-10 source contracts: semantic foundations, single-header/icon navigation, settings IA, shared composition primitives, Today, Log, Meals, History, Insights/Projection, utility/settings surfaces, and synchronized E2E labels.');
console.log('This validator is source evidence only. Device/runtime/accessibility/provider/store evidence remains separate and must not be inferred as PASS.');
