import fs from 'node:fs';

function source(path) {
  if (!fs.existsSync(path)) throw new Error(`Missing web visual parity file: ${path}`);
  return fs.readFileSync(path, 'utf8');
}
function includes(path, markers) {
  const text = source(path);
  for (const marker of markers) {
    if (!text.includes(marker)) throw new Error(`${path} is missing ${JSON.stringify(marker)}`);
  }
  return text;
}

const shell = includes('src/features/protected/universal/AuthenticatedWebShell.web.tsx', [
  "import './AuthenticatedMobileParity.web.css'", 'data-uiux-web-parity="true"', '<TopNav />', '<MoreOverlay />', '<BottomNav />',
]);
if (shell.includes('NativeProtectedTabs')) throw new Error('Web parity must retain the web shell and platform boundary.');
const webStyles = includes('src/features/protected/universal/AuthenticatedMobileParity.web.css', [
  '@media (max-width: 767px)', '[data-uiux-web-parity', '[data-uiux-screen', '[data-uiux-grouped-section',
  '[data-uiux-food-row', '[data-uiux-guidance', '[data-uiux-search-toolbar', ':focus-visible',
  '@media (prefers-reduced-motion: reduce)',
]);
const prefix = webStyles.slice(0, webStyles.indexOf('@media (max-width: 767px)'));
if (prefix.includes('[data-uiux-')) throw new Error('Web parity must not restyle desktop outside mobile media queries.');
includes('src/features/protected/web/MobileWebScreenFrame.tsx', [
  'data-uiux-screen={screen}', 'styles.heading', '{children}',
]);
includes('src/features/protected/web/MobileWebScreenFrame.module.css', [
  '.heading { display: none; }', '@media (max-width: 767px)',
]);

const routes = [
  ['today', 'today', 'Today', 'DashboardScreen'],
  ['history', 'history', 'History', 'HistoryScreen'],
  ['quick-log', 'log', 'Log', 'QuickLogScreen'],
  ['insights', 'insights', 'Insights', 'InsightsScreen'],
  ['meals', 'meals', 'Meals', 'FoodLibraryScreen'],
];
for (const [path, key, title, component] of routes) {
  includes(`src/app/(protected)/(tabs)/${path}.web.tsx`, [
    'MobileWebScreenFrame', `screen="${key}"`, `title="${title}"`, `<${component}`,
  ]);
}
for (const [path, key] of [
  ['profile', 'profile'], ['notifications', 'notifications'], ['premium', 'premium'],
  ['projection-simulator', 'projection'], ['install-app', 'install'],
]) {
  includes(`src/app/(protected)/${path}.web.tsx`, ['MobileWebScreenFrame', `screen="${key}"`]);
}
includes('src/components/ui/Card.jsx', ['data-uiux-card={variant}', '...restProps']);
includes('src/components/ui/LogSectionCard.jsx', [
  'data-uiux-grouped-section="true"', 'data-uiux-group-header="true"', 'data-uiux-group-body="true"',
]);
includes('src/components/ui/FoodEntryRow.jsx', ['data-uiux-food-row="true"']);
includes('src/components/ui/GuidanceSummaryCard.jsx', ['data-uiux-guidance="true"']);
includes('src/components/ui/SearchFilterQuickAddHeader.jsx', ['data-uiux-search-toolbar="true"']);
includes('src/features/dashboard/DashboardScreen.jsx', [
  '<TodayMobileSummary', 'onAddFood={onAddFood}', 'buildTodayGuidanceModel', 'buildDashboardMealCategoryGroups',
  '<AdPlacement placementKey="dashboardMain" />',
]);
includes('src/features/dashboard/components/TodayMobileSummary.jsx', [
  'data-uiux-today-summary="true"', 'macroCards', 'remainingCalories', 'onClick={onAddFood}',
]);
includes('src/features/dashboard/components/TodayMobileSummary.module.css', [
  '.summary { display: none; }', '@media (max-width: 767px)',
]);
includes('src/features/dashboard/DashboardScreen.module.css', ['.desktopHero { display: none; }']);
includes('src/features/quick-log/QuickLogScreen.jsx', [
  "label: 'Recent'", "label: 'Favorites'", "label: 'Saved meals'", 'styles.mobileActions',
  "openScanner('barcode')", "openScanner('food_photo')", 'onOpenMeals',
  '<AdPlacement placementKey="quickLogAfterSticky" />',
]);
includes('src/features/more/MoreOverlay.jsx', [
  'mobileSettingsPresentation', "'aria-modal': mobileSettingsPresentation || undefined", 'trapFocus={mobileSettingsPresentation}', 'styles.mobileHeader',
  'Close settings', 'navigateToMoreScreen',
]);
includes('src/features/more/MoreOverlay.module.css', [
  '@media (max-width: 767px)', 'height: 100dvh !important', '.panelMeasuring { visibility: visible; opacity: 1; }',
  '.menuSectionRows', '.mobileClose:focus-visible',
]);
console.log('Authenticated mobile-web visual-parity source validation: PASS.');
console.log('Verified protected-only mobile CSS, desktop-compatible routes, Today summary, Log actions, shared row/group semantics and responsive settings presentation.');
console.log('Source evidence only: authenticated browser screenshots, iOS/Android device renders, dependency-backed builds and accessibility QA are NOT implied.');
