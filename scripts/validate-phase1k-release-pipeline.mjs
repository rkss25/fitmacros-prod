#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const sourceOnly = args.has('--source-only');
const smokeOnly = args.has('--smoke-only');
const failures = [];

function read(relativePath) {
  try {
    return fs.readFileSync(path.join(root, relativePath), 'utf8');
  } catch {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }
}

function readJson(relativePath) {
  const text = read(relativePath);
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch (error) {
    failures.push(`Invalid JSON in ${relativePath}: ${error.message}`);
    return {};
  }
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function runPlanner(paths) {
  const result = spawnSync(process.execPath, ['./scripts/plan-release.mjs', '--json', ...paths], {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
  });
  if (result.status !== 0) {
    failures.push(`release planner smoke could not run for ${paths.join(', ')}`);
    return {};
  }
  try {
    return JSON.parse(result.stdout);
  } catch {
    failures.push(`release planner smoke returned invalid JSON for ${paths.join(', ')}`);
    return {};
  }
}

if (!smokeOnly) {
  const packageJson = readJson('package.json');
  const scripts = packageJson.scripts || {};
  const previewVercel = readJson('vercel.expo-preview.json');
  const productionVercel = readJson('vercel.json');
  const cutoverEvidence = readJson('docs/migration/react-native/evidence/phase1m/cutover-evidence.json');
  const cutoverApproved = cutoverEvidence?.gates?.explicitCutoverApproval?.status === 'passed';
  const zipScript = read('scripts/package-local-repo-zip.sh');
  const previewServer = read('scripts/serve-static-web.mjs');
  const releasePlanner = read('scripts/plan-release.mjs');
  const webBuildRunner = read('scripts/build-expo-web.mjs');

  const linearWebBuild = 'node ./scripts/build-expo-web.mjs';
  assert(scripts['web:build'] === linearWebBuild, 'web:build must use the repo-owned linear Expo web build runner.');
  assert(scripts['expo:web:build'] === linearWebBuild, 'expo:web:build must use the same linear Expo web build runner.');
  assert(webBuildRunner.includes("'export'") && webBuildRunner.includes("'--platform'") && webBuildRunner.includes("'web'"), 'Expo web build must perform a static Expo web export.');
  assert(webBuildRunner.includes('stamp-service-worker-build.mjs'), 'Expo web build must stamp the service worker.');
  assert(webBuildRunner.includes('validate-expo-web-foundation.mjs'), 'Expo web build must validate exported web output.');
  assert(scripts['web:preview'] === 'node ./scripts/serve-static-web.mjs', 'web:preview must use the repo-owned static preview server.');
  assert(String(scripts['native:doctor'] || '').includes('expo-doctor') && String(scripts['native:doctor'] || '').includes('expo install --check'), 'native:doctor must keep the Expo doctor/dependency checks.');
  assert(scripts['native:prebuild:clean'] === 'node ./scripts/validate-expo-native-prebuild.mjs', 'native:prebuild:clean must use isolated CNG prebuild validation directly.');
  assert(scripts['repo:zip-local'] === 'bash ./scripts/package-local-repo-zip.sh', 'repo:zip-local must use the CNG-aware packaging script.');
  assert(scripts['release:plan'] === 'node ./scripts/plan-release.mjs', 'release:plan must use the repo-owned classifier.');
  const usesPhase1kReleaseGate = (command) => {
    const value = String(command || '');
    return value.includes('validate-phase1k-release-pipeline.mjs') && value.includes('tsc --noEmit');
  };
  const usesCurrentLightweightGate = (command) => {
    const value = String(command || '');
    return value.includes('validate-phase1m-cutover-readiness.mjs') && value.includes('tsc --noEmit');
  };
  assert(usesCurrentLightweightGate(scripts['release:validate']), 'release:validate must follow the current lightweight Phase 1M cutover-readiness + TypeScript gate.');
  assert(usesCurrentLightweightGate(scripts.validate), 'validate must follow the current lightweight Phase 1M cutover-readiness + TypeScript gate.');
  assert(usesCurrentLightweightGate(scripts['ci:validate']), 'ci:validate must follow the current lightweight Phase 1M cutover-readiness + TypeScript gate.');
  assert(scripts['migration:phase1k:source:validate'] === 'node ./scripts/validate-phase1k-release-pipeline.mjs --source-only', 'Phase 1K source validation script is missing.');
  assert(scripts['migration:phase1k:test'] === 'node ./scripts/validate-phase1k-release-pipeline.mjs --smoke-only', 'Phase 1K smoke script is missing.');
  assert(usesPhase1kReleaseGate(scripts['migration:phase1k:validate']), 'Phase 1K validation must use the lightweight release-pipeline validator plus strict TypeScript.');
  assert(String(scripts['migration:phase1g:test'] || '').includes('publicContentRuntime.test.js') && !String(scripts['migration:phase1g:test'] || '').includes('PublicMarketingPages.test.jsx'), 'Normal Phase 1G tests must stay deterministic; rendered marketing regression belongs to :extended.');
  assert(String(scripts['migration:phase1h:test'] || '').includes('authSessionModel.test.ts') && !String(scripts['migration:phase1h:test'] || '').includes('App.authTransitions.test.jsx'), 'Normal Phase 1H tests must stay focused; broad auth regression belongs to :extended.');
  assert(String(scripts['migration:phase1i:test'] || '').includes('protectedFeatureRegistry.test.ts') && !String(scripts['migration:phase1i:test'] || '').includes('DashboardScreen.test.jsx'), 'Normal Phase 1I tests must stay focused and Firebase-process-independent.');
  assert(String(scripts['migration:phase1j:test'] || '').includes('billingRuntime.test.js') && !String(scripts['migration:phase1j:test'] || '').includes('paddleBilling.test.js'), 'Normal Phase 1J tests must stay deterministic; provider-heavy diagnostics belong to :extended.');
  assert(Boolean(scripts['migration:phase1g:test:extended'] && scripts['migration:phase1h:test:extended'] && scripts['migration:phase1i:test:extended'] && scripts['migration:phase1j:test:extended']), 'Extended behavior diagnostics must remain available without blocking the normal gate.');

  assert(previewVercel.buildCommand === 'npm run web:build', 'Expo Vercel preview must build through npm run web:build.');
  assert(previewVercel.outputDirectory === 'dist', 'Expo Vercel preview outputDirectory must be dist.');
  assert(previewVercel.installCommand === 'npm ci', 'Expo Vercel preview must install from the committed lockfile with npm ci.');
  assert(previewVercel.cleanUrls === true, 'Expo Vercel preview must use clean URLs for static route output.');
  const previewRewrites = Array.isArray(previewVercel.rewrites) ? previewVercel.rewrites : [];
  assert(previewRewrites.some((entry) => entry.source === '/__/auth/(.*)' && String(entry.destination || '').includes('firebaseapp.com/__/auth/$1')), 'Expo Vercel preview must preserve the Firebase auth-helper rewrite.');
  assert(!previewRewrites.some((entry) => String(entry.destination || '').endsWith('.html') || entry.source === '/(.*)'), 'Expo Vercel preview must not retain Vite static-file or SPA fallback rewrites.');
  const previewHeaders = Array.isArray(previewVercel.headers) ? previewVercel.headers : [];
  assert(previewHeaders.some((entry) => entry.source === '/sw.js'), 'Expo Vercel preview must preserve service-worker headers.');
  assert(previewHeaders.some((entry) => entry.source === '/((?!__/auth).*)'), 'Expo Vercel preview must preserve the main CSP/security header surface.');
  assert(previewHeaders.some((entry) => entry.source === '/today'), 'Expo Vercel preview must preserve protected-route X-Robots coverage.');

  // Phase 1M owns production cutover. Phase 1K must accept the reviewed Expo owner only after that approval is recorded.
  if (cutoverApproved) {
    assert(productionVercel.buildCommand === 'npm run web:build' && productionVercel.outputDirectory === 'dist', 'Approved production vercel.json must use the Phase 1K Expo web pipeline.');
  } else {
    assert(!productionVercel.buildCommand && !productionVercel.outputDirectory, 'Active production vercel.json must remain legacy-owned until the Phase 1M cutover approval.');
  }

  for (const excluded of ["-x './node_modules'", "-x './functions/node_modules'", "-x './dist'", "-x './.expo'", "-x './ios'", "-x './android'"]) {
    assert(zipScript.includes(excluded), `CNG packaging must exclude ${excluded.replace("-x ", '')}.`);
  }
  assert(zipScript.includes('app.config.ts') && zipScript.includes('eas.json'), 'CNG packaging must require Expo source configuration.');
  assert(!zipScript.includes('capacitor.config.json\" ]] || fail'), 'CNG packaging must not require legacy Capacitor config.');
  assert(!zipScript.includes("-x './.git'"), 'CNG packaging must preserve .git when it exists.');
  assert(!/\.env(?:\.\*|')/.test(zipScript.match(/-x[^\n]*/g)?.join('\n') || ''), 'CNG packaging must not exclude repo-owned env files.');

  assert(previewServer.includes('dist') && previewServer.includes('.html'), 'web:preview must serve Expo dist with clean static-route resolution.');
  for (const token of ['vercelDeploy', 'nativeBuild', 'easUpdateCandidate', 'noDeploy', 'firebaseBackend', 'firestoreOnly']) {
    assert(releasePlanner.includes(token), `release planner must classify ${token}.`);
  }

  assert(read('docs/migration/react-native/PHASE-1K-RELEASE-PIPELINE.md').includes('Phase 1K'), 'Phase 1K implementation document is missing.');
  assert(read('docs/release/release-workflow.md').includes('EAS Update candidate'), 'Release workflow docs must explain EAS Update candidate classification.');
  assert(read('README.md').includes('npm run web:build'), 'README must expose the Expo web build command.');
}

if (!sourceOnly) {
  const web = runPlanner(['src/features/dashboard/DashboardScreen.jsx']);
  assert(web.needs?.vercelDeploy === true, 'Shared app code must classify as a Vercel deploy.');
  assert(web.needs?.nativeBuild === false, 'Shared JS/TS alone must not require a native binary rebuild.');
  assert(web.needs?.easUpdateCandidate === true, 'Shared JS/TS should classify as an EAS Update candidate.');

  const webOnly = runPlanner(['src/platform/billing/billingService.web.ts']);
  assert(webOnly.needs?.vercelDeploy === true, 'Web-only provider code must classify as a Vercel deploy.');
  assert(webOnly.needs?.nativeValidation === false, 'Web-only provider code must not require native validation.');

  const nativeConfig = runPlanner(['app.config.ts']);
  assert(nativeConfig.needs?.nativeBuild === true, 'Expo app config changes must require a native build.');
  assert(nativeConfig.needs?.vercelDeploy === true, 'Expo app config changes must also be considered for web output.');

  const firebase = runPlanner(['functions/index.js']);
  assert(firebase.needs?.firebaseBackend === true, 'Functions changes must classify as a Firebase backend deploy.');
  assert(firebase.needs?.vercelDeploy === false, 'Functions-only changes must not require a Vercel deploy.');

  const docsOnly = runPlanner(['docs/migration/react-native/PHASE-1K-RELEASE-PIPELINE.md']);
  assert(docsOnly.needs?.noDeploy === true, 'Docs-only changes must classify as no runtime deploy.');

  const testsOnly = runPlanner(['src/features/dashboard/DashboardScreen.test.jsx']);
  assert(testsOnly.needs?.noDeploy === true, 'Test-only changes must classify as no runtime deploy.');
}

if (failures.length) {
  console.error(`Phase 1K release-pipeline validation failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

if (sourceOnly) console.log('Phase 1K release-pipeline source validation passed.');
else if (smokeOnly) console.log('Phase 1K release-planner smoke validation passed.');
else console.log('Phase 1K release-pipeline validation passed.');
