#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const sourceExtensions = new Set(['.js', '.jsx', '.ts', '.tsx']);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

function walkSourceFiles(relativeDirectory, { includeTests = false } = {}) {
  const directory = path.join(root, relativeDirectory);
  if (!fs.existsSync(directory)) return [];

  const files = [];
  const stack = [directory];

  while (stack.length) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolute);
        continue;
      }
      if (!sourceExtensions.has(path.extname(entry.name))) continue;
      if (!includeTests && /\.(test|spec)\.[^.]+$/.test(entry.name)) continue;
      files.push(absolute);
    }
  }

  return files.sort();
}

for (const requiredFile of [
  'src/runtime/index.ts',
  'src/runtime/brain/brainRuntime.contract.ts',
  'src/runtime/brain/brainRuntime.ts',
  'src/runtime/state/brainRuntimeState.contract.ts',
  'src/runtime/state/brainRuntimeState.ts',
  'src/runtime/domain/domainRuntime.ts',
  'src/domain/indexPublic.js',
  'src/runtime/brain/brainRuntime.test.ts',
  'src/core/engine/scenarios/brainRuntimeParity.test.ts',
  'src/runtime/state/brainRuntimeState.test.ts',
  'src/runtime/domain/domainRuntime.test.ts',
  'src/lib/architecture/universalRuntimeBoundary.test.js',
]) {
  assert(exists(requiredFile), `Missing Phase 1B.5 runtime compatibility file: ${requiredFile}`);
}

const providerAndUiTokens = [
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  '@react-native-firebase/',
  "from 'firebase/",
  'from "firebase/',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'Platform.OS',
  "from 'react'",
  'from "react"',
];

for (const relativeDirectory of ['src/core/engine', 'src/domain']) {
  for (const absolute of walkSourceFiles(relativeDirectory)) {
    const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
    const source = fs.readFileSync(absolute, 'utf8');
    for (const token of providerAndUiTokens) {
      assert(
        !source.includes(token),
        `${relative} must stay universal and cannot contain provider/UI runtime token: ${token}`
      );
    }
  }
}

for (const absolute of walkSourceFiles('src/domain')) {
  const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
  const source = fs.readFileSync(absolute, 'utf8');
  for (const token of ['window.localStorage', 'document.cookie', 'navigator.mediaDevices']) {
    assert(!source.includes(token), `${relative} must not own browser-only domain runtime behavior (${token}).`);
  }
}

const templateUsageSource = read('src/domain/templateUsageLimits.js');
assert(
  templateUsageSource.includes('environment = globalThis'),
  'Template usage domain helper must use the universal globalThis-compatible storage probe.'
);
assert(
  !templateUsageSource.includes('typeof window') && !templateUsageSource.includes('window.localStorage'),
  'Template usage domain helper must not depend directly on the browser window global.'
);

const runtimeForbiddenTokens = [
  '@/features/',
  '@/components/',
  '@/stores/',
  '@/platform/',
  '@/data/firebase/',
  '@/lib/firebase/',
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  '@react-native-firebase/',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'window.',
  'document.',
  'navigator.',
  'Platform.OS',
];

// Phase 1B.5/1C compatibility ownership is limited to the Brain/domain/state
// runtime. Later approved migration phases add other runtime namespaces such as
// auth/session that may orchestrate platform adapters or stores. Those later
// namespaces are validated by their own phase guards and must not be mistaken
// for Brain/domain leakage here.
const brainDomainRuntimeFiles = [
  ...walkSourceFiles('src/runtime/brain'),
  ...walkSourceFiles('src/runtime/domain'),
  ...walkSourceFiles('src/runtime/state'),
];

for (const absolute of brainDomainRuntimeFiles) {
  const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
  const source = fs.readFileSync(absolute, 'utf8');
  for (const token of runtimeForbiddenTokens) {
    assert(!source.includes(token), `${relative} must remain provider/UI neutral (${token}).`);
  }
}

const brainRuntimeSource = read('src/runtime/brain/brainRuntime.ts');
assert(
  brainRuntimeSource.includes("from '@/core/engine/publicRuntime'"),
  'Universal Brain runtime must delegate to the canonical publicRuntime boundary.'
);
assert(
  !brainRuntimeSource.includes("from '@/core/engine/index'"),
  'Universal Brain runtime must not bypass the canonical publicRuntime boundary.'
);
assert(
  brainRuntimeSource.includes('runUniversalBrainEngine') &&
    brainRuntimeSource.includes('buildUniversalBrainOutput'),
  'Universal Brain runtime must expose raw-engine and state-snapshot compatibility entry points.'
);

const domainPublicSource = read('src/domain/indexPublic.js');
for (const domainOwner of [
  'autoLog',
  'dailyLogs',
  'features',
  'goals',
  'macros',
  'profile',
  'programPhases',
  'subscription',
  'targets',
  'templates',
  'weightLogs',
]) {
  assert(
    domainPublicSource.includes(`from './${domainOwner}'`),
    `Canonical domain public boundary must delegate to domain owner ${domainOwner}.`
  );
}
const domainRuntimeSource = read('src/runtime/domain/domainRuntime.ts');
assert(
  domainRuntimeSource.includes("export * from '@/domain/indexPublic'"),
  'Universal domain runtime must re-export the canonical domain public boundary instead of duplicating domain logic.'
);

const storeSource = read('src/stores/coreEngine.selectors.js');
assert(
  storeSource.includes("from '../runtime/brain/brainRuntime'"),
  'Legacy coreEngine selector must delegate its pure engine-output builder to the universal runtime boundary.'
);
assert(
  !storeSource.includes("from '../core/engine/publicRuntime'"),
  'Legacy coreEngine selector must not keep a second direct runCoreEngine orchestration path.'
);
assert(
  !storeSource.includes('function buildContract('),
  'The additive engine contract builder must have one runtime owner, not a duplicate store implementation.'
);

const scenarioFixtureSource = read('src/core/engine/scenarios/brainScenarioFixtures.js');
const scenarioIds = [...scenarioFixtureSource.matchAll(/scenarioId:\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);
assert(scenarioIds.length === 31, `Expected the canonical Brain scenario catalog to remain at 31 scenarios, found ${scenarioIds.length}.`);
assert(new Set(scenarioIds).size === scenarioIds.length, 'Brain scenario IDs must remain unique.');

const runtimeTestSource = read('src/runtime/brain/brainRuntime.test.ts');
assert(
  !runtimeTestSource.includes('brainScenarioFixtures'),
  'Runtime-layer tests must not bypass the public Brain boundary to import internal scenario fixtures.'
);
const parityTestSource = read('src/core/engine/scenarios/brainRuntimeParity.test.ts');
assert(
  parityTestSource.includes('brainScenarioCatalog') && parityTestSource.includes('toEqual(canonicalOutput)'),
  'Engine-owned runtime parity tests must compare the universal runtime against canonical scenario engine outputs.'
);

const viteConfigSource = read('vite.config.js');
assert(
  viteConfigSource.includes("find: '@'") && viteConfigSource.includes("new URL('./src', import.meta.url)"),
  'Legacy Vite/Vitest must resolve the same @ -> src alias used by the Expo/TypeScript runtime.'
);

const packageJson = JSON.parse(read('package.json'));
assert(
  packageJson.scripts?.['expo:brain:validate'] === 'node ./scripts/validate-brain-runtime-compatibility.mjs',
  'package.json must expose expo:brain:validate.'
);
assert(
  typeof packageJson.scripts?.['expo:brain:test'] === 'string' && packageJson.scripts['expo:brain:test'].includes('brainScenarios.test.js'),
  'package.json must expose a focused Brain/domain/runtime parity test command including the canonical scenario suite.'
);

if (failures.length) {
  console.error(`Expo Phase 1B.5 Brain/domain/runtime compatibility validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo Phase 1B.5 Brain/domain/runtime compatibility validation passed.');
console.log(`Verified canonical named Brain scenarios: ${scenarioIds.length}.`);
