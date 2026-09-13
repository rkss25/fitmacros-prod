#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

for (const required of [
  'src/components/lists/index.ts',
  'src/components/lists/listPerformance.ts',
  'src/components/lists/VirtualizedScreenList.tsx',
  'src/components/lists/VirtualizedSectionList.tsx',
  'src/components/lists/VirtualizedLogList.tsx',
  'src/components/lists/VirtualizedHistoryList.tsx',
  'src/components/lists/listPerformance.test.ts',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx',
  'src/navigation/protected/NativeProtectedTabs.tsx',
]) {
  assert(exists(required), `Missing Phase 2E source owner: ${required}`);
}

if (!failures.length) {
  const packageJson = JSON.parse(read('package.json'));
  assert(
    packageJson.scripts?.['migration:phase2e:source:validate'] === 'node ./scripts/validate-phase2e-native-lists.mjs',
    'package.json must expose the Phase 2E source audit.',
  );
  assert(
    !packageJson.dependencies?.['@shopify/flash-list'] && !packageJson.devDependencies?.['@shopify/flash-list'],
    'Phase 2E must not add FlashList before real-device profiling demonstrates a material need.',
  );

  const performanceContract = read('src/components/lists/listPerformance.ts');
  for (const required of [
    'NATIVE_LIST_PERFORMANCE_PROFILES',
    'NATIVE_LIST_WORKLOAD_PROFILES',
    "todayEntries: 'feed'",
    "historyDays: 'history'",
    "historyEntries: 'dense'",
    "quickLogResults: 'dense'",
    "mealTemplates: 'feed'",
    'createFixedItemLayout',
  ]) {
    assert(performanceContract.includes(required), `Native list performance contract is missing: ${required}`);
  }

  const flatList = read('src/components/lists/VirtualizedScreenList.tsx');
  for (const required of [
    '<FlatList',
    'performanceProfile',
    'getNativeListPerformanceProfile',
    'contentInsetAdjustmentBehavior="never"',
    'keyboardDismissMode={keyboardDismissMode}',
    'keyboardShouldPersistTaps={keyboardShouldPersistTaps}',
  ]) {
    assert(flatList.includes(required), `VirtualizedScreenList is missing Phase 2E behavior: ${required}`);
  }
  for (const forbidden of ['<ScrollView', 'window.', 'document.', 'visualViewport', '@shopify/flash-list']) {
    assert(!flatList.includes(forbidden), `VirtualizedScreenList must remain a FlatList-owned native/RNW boundary (${forbidden}).`);
  }

  const sectionList = read('src/components/lists/VirtualizedSectionList.tsx');
  for (const required of [
    '<SectionList',
    'performanceProfile',
    "performanceProfile = 'history'",
    'stickySectionHeadersEnabled = true',
    'contentInsetAdjustmentBehavior="never"',
  ]) {
    assert(sectionList.includes(required), `VirtualizedSectionList is missing Phase 2E behavior: ${required}`);
  }
  for (const forbidden of ['<ScrollView', 'window.', 'document.', 'visualViewport', '@shopify/flash-list']) {
    assert(!sectionList.includes(forbidden), `VirtualizedSectionList must remain a SectionList-owned native/RNW boundary (${forbidden}).`);
  }

  const logList = read('src/components/lists/VirtualizedLogList.tsx');
  assert(logList.includes('VirtualizedScreenList'), 'Native log workloads must be owned by FlatList through VirtualizedScreenList.');
  assert(logList.includes('NATIVE_LIST_WORKLOAD_PROFILES.todayEntries'), 'Native log workloads must consume the fitmacros feed profile.');

  const historyList = read('src/components/lists/VirtualizedHistoryList.tsx');
  assert(historyList.includes('VirtualizedSectionList'), 'Native History workloads must be owned by SectionList through VirtualizedSectionList.');
  assert(historyList.includes('NATIVE_LIST_WORKLOAD_PROFILES.historyDays'), 'Native History workloads must consume the fitmacros history profile.');
  assert(historyList.includes('stickySectionHeadersEnabled'), 'Native History must use native sticky section headers rather than fixed browser positioning.');
  assert(!historyList.includes('<ScrollView'), 'Native History list must not create independently scrolling day-card content.');

  const featureSurface = read('src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx');
  assert(featureSurface.includes('VirtualizedScreenList'), 'Current native protected feature surfaces must use the shared Phase 2E virtualized screen owner.');
  assert(featureSurface.includes('performanceProfile="screen"'), 'Current native protected feature surfaces must use the bounded screen performance profile.');
  assert(!featureSurface.includes('<ScrollView'), 'Current native protected feature surfaces must not keep a competing vertical ScrollView.');
  assert(!featureSurface.includes("from 'react-native';\nimport { ScrollView"), 'Current native protected feature surfaces must not import ScrollView directly.');

  const nativeTabs = read('src/navigation/protected/NativeProtectedTabs.tsx');
  for (const required of ['freezeOnBlur: true', 'popToTopOnBlur: false', 'lazy: true']) {
    assert(nativeTabs.includes(required), `Phase 2E must preserve Phase 2C tab/list state behavior: ${required}`);
  }

  const phase2dComposer = read('src/components/primitives/composer/ComposerContent.native.tsx');
  assert(phase2dComposer.includes('FormScrollView'), 'Phase 2E must not replace the composer-specific keyboard-aware internal scroll owner with a screen list.');

  const allListSources = [performanceContract, flatList, sectionList].join('\n');
  for (const forbidden of ['@capacitor/', 'window.visualViewport', 'document.body']) {
    assert(!allListSources.includes(forbidden), `Phase 2E list owners must remain browser/WebView workaround-free (${forbidden}).`);
  }

  assert(!exists('ios'), 'Generated iOS CNG root must remain absent from repository source.');
  assert(!exists('android'), 'Generated Android CNG root must remain absent from repository source.');
}

if (failures.length) {
  console.error(`Phase 2E native lists/scrolling source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2E native lists/scrolling source validation passed.');
console.log('Verified: bounded FlatList/SectionList owners, one-scroll-owner protected native surfaces, native sticky-section ownership, fitmacros workload profiles, preserved tab scroll-state semantics, no FlashList adoption, and browser/Capacitor isolation.');
console.log('Real-device frame-time profiling, realistic high-volume datasets, iOS/Android memory behavior, and final workload tuning remain intentionally deferred evidence.');
