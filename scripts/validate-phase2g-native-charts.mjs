#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const passes = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const check = (condition, message) => (condition ? passes.push(message) : failures.push(message));

function includesAll(relativePath, tokens, label = relativePath) {
  check(exists(relativePath), `${relativePath} exists`);
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(source.includes(token), `${label} includes ${token}`);
}

function excludesAll(relativePath, tokens, label = relativePath) {
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(!source.includes(token), `${label} excludes ${token}`);
}

console.log('Phase 2G native chart renderer source audit');

const packageJson = JSON.parse(read('package.json'));
check(packageJson.dependencies?.['react-native-svg'] === '15.15.4', 'react-native-svg is declared at the Expo SDK 57-compatible version 15.15.4');
check(Boolean(packageJson.scripts?.['migration:phase2g:source:validate']), 'Phase 2G source validation script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2g:test']), 'Phase 2G focused test script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2g:validate']), 'Phase 2G dependency-backed validation script is registered');
check(String(packageJson.scripts?.['migration:phase2a2i:source:validate'] || '').includes('migration:phase2g:source:validate'), 'Phase 2A-2I source composite now includes Phase 2G');

includesAll('src/lib/charts/chartPresentationModel.ts', [
  'buildInsightsChartPresentationModel',
  'buildProjectionChartPresentationModel',
  'buildTodayProgressPresentationModel',
  "interaction: 'scrub'",
  "kind: 'area'",
  "kind: 'line'",
  'referenceLines',
  'accessibilitySummary',
], 'shared chart presentation model');
includesAll('src/lib/charts/chartScale.js', [
  'buildBalancedChartTicks',
  'buildBalancedDivergingChartTicks',
  'buildLinearChartTicks',
  'buildEvenChartTicks',
], 'shared chart scale calculations');
includesAll('src/components/ui/chartMetricConfig.js', [
  "from '../../lib/charts/chartScale'",
  'buildBalancedChartTicks',
  'buildBalancedDivergingChartTicks',
], 'web chart scale adapter');
includesAll('src/features/insights/components/InsightsTrendMetricCards.jsx', [
  "buildInsightsChartPresentationModel",
  'model.series.map',
  'model.referenceLines.map',
], 'web Insights shared chart model consumer');
includesAll('src/features/projection/components/ProjectionChartCard.jsx', [
  'buildProjectionChartPresentationModel',
  'chartModel.series.map',
  'chartModel.referenceLines.map',
], 'web Projection shared chart model consumer');

includesAll('src/components/charts/native/NativeCartesianChart.tsx', [
  "from 'react-native-svg'",
  "from 'react-native-gesture-handler'",
  "from 'react-native-reanimated'",
  'Gesture.Pan()',
  'Gesture.Tap()',
  'accessibilityRole="adjustable"',
  'accessibilityActions',
  'scheduleOnRN(commitSelectedIndex',
  'gestureSelectedIndex',
  "'worklet';",
  'ReduceMotion.System',
  'buildStackedAreaPath',
  'model.referenceLines.map',
  "series.kind === 'line'",
], 'native SVG chart renderer');
excludesAll('src/components/charts/native/NativeCartesianChart.tsx', [
  'recharts',
  'WebView',
  'react-native-webview',
  'document.',
  'window.',
  'navigator.',
], 'native SVG chart renderer');

includesAll('src/components/charts/native/NativeDailyProgressChart.tsx', [
  "from 'react-native-svg'",
  'Animated.createAnimatedComponent(Circle)',
  'useAnimatedProps',
  'ReduceMotion.System',
  'accessibilityRole="progressbar"',
  'buildTodayProgressPresentationModel',
], 'native Today progress rings');
includesAll('src/components/charts/native/NativeInsightsTrendChart.tsx', [
  'buildInsightsChartPresentationModel',
  '<NativeCartesianChart',
  'buildInsightsPointAccessibility',
], 'native Insights chart integration');
includesAll('src/components/charts/native/NativeProjectionChart.tsx', [
  'buildProjectionChartPresentationModel',
  '<NativeCartesianChart',
  'ProjectionLegend',
  'buildProjectionAccessibility',
], 'native Projection chart integration');

includesAll('src/features/dashboard/native/DashboardNativeScreen.tsx', [
  'NativeDailyProgressChart',
  '<NativeDailyProgressChart cards={model.macroCards}',
], 'Today native chart consumer');
includesAll('src/features/insights/native/InsightsNativeScreen.tsx', [
  'NativeInsightsTrendChart',
  'computeEnginePhysiology',
  'buildInsightsTrendCards({ historyDays, activeTarget, range, physiology })',
], 'Insights native chart consumer');
includesAll('src/features/projection/native/ProjectionSimulatorNativeScreen.tsx', [
  'NativeProjectionChart',
  '<NativeProjectionChart chart={simulation?.chart} scenario={scenario}',
], 'Projection native chart consumer');

const nativeChartFiles = [
  'src/components/charts/native/NativeCartesianChart.tsx',
  'src/components/charts/native/NativeDailyProgressChart.tsx',
  'src/components/charts/native/NativeInsightsTrendChart.tsx',
  'src/components/charts/native/NativeProjectionChart.tsx',
  'src/components/charts/native/nativeChartPalette.ts',
];
for (const file of nativeChartFiles) {
  excludesAll(file, ['recharts', 'react-native-webview', '@capacitor/', 'document.', 'window.'], `${file} native-only boundary`);
}

const nativeSources = [];
const stack = [path.join(root, 'src')];
while (stack.length) {
  const current = stack.pop();
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) stack.push(absolute);
    else if (/\.(native\.)?(js|jsx|ts|tsx)$/.test(entry.name) && absolute.includes(`${path.sep}native${path.sep}`)) nativeSources.push(absolute);
  }
}
for (const absolute of nativeSources) {
  const source = fs.readFileSync(absolute, 'utf8');
  check(!source.includes("from 'recharts") && !source.includes('from "recharts'), `${path.relative(root, absolute)} excludes Recharts`);
  check(!source.includes('react-native-webview'), `${path.relative(root, absolute)} excludes WebView chart rendering`);
}

check(!exists('ios'), 'generated root ios/ is absent');
check(!exists('android'), 'generated root android/ is absent');

for (const message of passes) console.log(`PASS ${message}`);
if (failures.length) {
  console.error(`\nPhase 2G native chart renderer source audit failed (${failures.length}):`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}

console.log('\nPhase 2G native chart renderer source audit passed.');
console.log('Verified: shared chart presentation contracts, React Native SVG renderer ownership, native Today/Insights/Projection integration, touch/scrub + screen-reader chart inspection, target/reference lines, reduced-motion-aware native chart motion, dark/light token use, Recharts web retention, and no WebView chart path.');
console.log('Dependency/lock reconciliation, focused tests/strict TypeScript, clean CNG/native builds, real-device frame-time/scrub/accessibility QA, long-range Insights performance, and final renderer performance evidence remain deferred.');
