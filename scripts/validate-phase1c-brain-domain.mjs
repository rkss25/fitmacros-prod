#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const failures = [];
const requiredScenarioIds = [
  'manual_target_differs_from_recommended_but_safe',
  'target_changed_mid_range_uses_daily_snapshots',
  'observed_tdee_low_logging_stays_unavailable',
  'observed_tdee_target_change_reduces_confidence',
  'strategy_target_review_receipt_completes_same_day',
  'strategy_terminal_rolling_window_does_not_restart',
  'strategy_conflict_suppression_preserves_distinct_warning',
];

const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

function walkFiles(relativeDirectory) {
  const directory = path.join(root, relativeDirectory);
  if (!fs.existsSync(directory)) return [];

  const files = [];
  const stack = [directory];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) stack.push(absolute);
      else files.push(absolute);
    }
  }
  return files.sort();
}

for (const relativePath of [
  'src/core/engine/publicRuntime.js',
  'src/core/engine/indexPublic.js',
  'src/core/engine/scenarios/brainScenarioFixtures.js',
  'src/core/engine/scenarios/brainRuntimeParity.test.ts',
  'src/domain/indexPublic.js',
  'src/runtime/brain/brainRuntime.contract.ts',
  'src/runtime/brain/brainRuntime.ts',
  'src/runtime/domain/domainRuntime.contract.ts',
  'src/runtime/domain/domainRuntime.ts',
  'src/runtime/state/brainRuntimeState.contract.ts',
  'src/runtime/state/brainRuntimeState.ts',
  'src/lib/architecture/brainCoachingWindowBoundary.test.js',
  'src/lib/architecture/consumerViewModelBoundary.test.js',
  'src/lib/architecture/domainAdapterBoundary.test.js',
  'src/lib/architecture/engineBoundary.test.js',
  'src/lib/architecture/guidanceBoundary.test.js',
  'src/lib/architecture/guidanceSurfaceBoundary.test.js',
  'src/lib/architecture/projectionBoundary.test.js',
  'src/lib/architecture/universalRuntimeBoundary.test.js',
  'docs/migration/react-native/evidence/phase1a/brain-domain-golden-baseline.json',
  'docs/migration/react-native/PHASE-1C-BRAIN-DOMAIN.md',
]) {
  assert(exists(relativePath), `Missing Phase 1C contract/evidence file: ${relativePath}`);
}

const tsconfig = JSON.parse(read('tsconfig.json'));
assert(tsconfig.compilerOptions?.allowJs === true, 'Phase 1C must keep allowJs=true while canonical Brain/domain JavaScript is preserved.');
assert(tsconfig.compilerOptions?.checkJs === false, 'Phase 1C must keep checkJs=false; mass JS conversion is not part of this phase.');

const unexpectedTypedCanonicalFiles = [
  ...walkFiles('src/core/engine'),
  ...walkFiles('src/domain'),
].filter((absolute) => {
  const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
  if (!/\.tsx?$/.test(relative)) return false;
  return relative !== 'src/core/engine/scenarios/brainRuntimeParity.test.ts';
});
assert(
  unexpectedTypedCanonicalFiles.length === 0,
  `Canonical Brain/domain implementation must remain JavaScript in Phase 1C; unexpected TS files: ${unexpectedTypedCanonicalFiles.map((absolute) => path.relative(root, absolute)).join(', ')}`
);

const brainRuntimeSource = read('src/runtime/brain/brainRuntime.ts');
assert(
  brainRuntimeSource.includes("from '@/core/engine/publicRuntime'"),
  'Universal Brain runtime must delegate through the canonical publicRuntime boundary.'
);
assert(
  !/@\/core\/engine\/(?!publicRuntime)/.test(brainRuntimeSource),
  'Universal Brain runtime must not import canonical Brain internals directly.'
);

const domainRuntimeSource = read('src/runtime/domain/domainRuntime.ts');
assert(
  domainRuntimeSource.includes("export * from '@/domain/indexPublic'"),
  'Universal domain runtime must re-export the canonical public domain barrel.'
);

const domainContractSource = read('src/runtime/domain/domainRuntime.contract.ts');
for (const requiredType of [
  'ProfileRuntimeModel',
  'MacroTargetRuntimeModel',
  'DailyLogRuntimeModel',
  'WeightLogRuntimeModel',
  'ProgramPhaseRuntimeModel',
  'FitmacrosTargetSource',
]) {
  assert(domainContractSource.includes(`type ${requiredType}`), `Typed public domain contract is missing ${requiredType}.`);
}

const brainContractSource = read('src/runtime/brain/brainRuntime.contract.ts');
for (const requiredType of ['BrainEngineInput', 'BrainEngineOutput', 'BrainRuntimeOutput', 'UniversalBrainRuntime']) {
  assert(brainContractSource.includes(`type ${requiredType}`), `Typed Brain runtime contract is missing ${requiredType}.`);
}
assert(
  brainContractSource.includes('ProfileRuntimeModel') &&
    brainContractSource.includes('MacroTargetRuntimeModel') &&
    brainContractSource.includes('DailyLogRuntimeModel'),
  'Brain engine input must consume the typed public domain models instead of opaque records for core product inputs.'
);

const stateContractSource = read('src/runtime/state/brainRuntimeState.contract.ts');
assert(
  stateContractSource.includes('ProfileRuntimeModel') &&
    stateContractSource.includes('MacroTargetRuntimeModel') &&
    stateContractSource.includes('WeightLogRuntimeModel') &&
    stateContractSource.includes('ProgramPhaseRuntimeModel'),
  'Brain runtime state snapshot must expose typed profile/target/history/program-phase boundaries.'
);

const runtimeIndexSource = read('src/runtime/index.ts');
for (const publicType of [
  'BrainEngineOutput',
  'ProfileRuntimeModel',
  'MacroTargetRuntimeModel',
  'DailyLogRuntimeModel',
  'WeightLogRuntimeModel',
  'ProgramPhaseRuntimeModel',
]) {
  assert(runtimeIndexSource.includes(publicType), `Universal runtime index must publicly export ${publicType}.`);
}

const fixtureSource = read('src/core/engine/scenarios/brainScenarioFixtures.js');
const fixtureSha = crypto.createHash('sha256').update(fixtureSource).digest('hex');
const golden = JSON.parse(read('docs/migration/react-native/evidence/phase1a/brain-domain-golden-baseline.json'));
const scenarioIds = [...fixtureSource.matchAll(/scenarioId:\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);
assert(scenarioIds.length === 31, `Phase 1C requires the canonical 31-scenario Brain catalog; found ${scenarioIds.length}.`);
assert(new Set(scenarioIds).size === 31, 'Canonical Brain scenario IDs must remain unique.');
assert(golden.scenarioCount === 31 && golden.scenarios?.length === 31, 'Frozen Phase 1A Brain/domain golden baseline must retain 31 scenarios.');
assert(fixtureSha === golden.sourceFixtureSha256, 'Canonical Brain scenario fixture hash drifted from the frozen Phase 1A baseline.');
assert(
  golden.canonicalEngineTreeSha256 === '8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f',
  'Frozen canonical Brain tree fingerprint evidence is missing or changed.'
);
for (const scenarioId of requiredScenarioIds) {
  assert(scenarioIds.includes(scenarioId), `Brain v2 hardening scenario is missing: ${scenarioId}.`);
}

const parityTestSource = read('src/core/engine/scenarios/brainRuntimeParity.test.ts');
assert(
  parityTestSource.includes('brainScenarioCatalog') && parityTestSource.includes('toEqual(canonicalOutput)'),
  'Universal runtime parity test must compare every scenario engine step to canonical output.'
);

const consumerBoundarySource = read('src/lib/architecture/consumerViewModelBoundary.test.js');
for (const consumer of ['dashboardViewModel.js', 'insightsViewModel.js', 'projectionEngine.js', 'projectionGuidance.js']) {
  assert(consumerBoundarySource.includes(consumer), `Consumer boundary coverage is missing ${consumer}.`);
}
assert(
  consumerBoundarySource.includes('publicRuntime') && consumerBoundarySource.includes('indexPublic'),
  'Today/Insights/Projection consumers must remain restricted to approved public engine surfaces.'
);

const runtimeForbiddenTokens = [
  '@/features/',
  '@/components/',
  '@/stores/',
  '@/platform/',
  '@/data/firebase/',
  '@/lib/firebase/',
  '@capacitor/',
  '@react-native-firebase/',
  'window.',
  'document.',
  'navigator.',
  'Platform.OS',
];
// Phase 1C owns only the Brain/domain/state compatibility runtime. Later migration
// phases legitimately add other runtime namespaces (for example auth/session) that
// may orchestrate platform adapters or stores. Keep this guard scoped to the
// Phase 1C-owned runtime so later approved architecture cannot create false
// Brain/domain regressions.
const phase1cRuntimeFiles = [
  ...walkFiles('src/runtime/brain'),
  ...walkFiles('src/runtime/domain'),
  ...walkFiles('src/runtime/state'),
].filter((file) => /\.(js|jsx|ts|tsx)$/.test(file) && !/\.(test|spec)\./.test(file));

for (const absolute of phase1cRuntimeFiles) {
  const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
  const source = fs.readFileSync(absolute, 'utf8');
  for (const token of runtimeForbiddenTokens) {
    assert(!source.includes(token), `${relative} must remain platform/provider/UI neutral (${token}).`);
  }
}

const packageJson = JSON.parse(read('package.json'));
for (const scriptName of [
  'migration:phase1c:source:validate',
  'migration:phase1c:test',
  'migration:phase1c:validate',
]) {
  assert(typeof packageJson.scripts?.[scriptName] === 'string', `package.json must expose ${scriptName}.`);
}

if (failures.length) {
  console.error(`Phase 1C Brain/domain source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 1C Brain/domain source validation passed.');
console.log('Verified: canonical JS ownership, typed public contracts, 31 frozen scenarios, Brain v2 hardening fixtures, consumer boundaries, and provider-neutral runtime layering.');
