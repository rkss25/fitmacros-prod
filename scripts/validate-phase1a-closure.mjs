import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const failures = [];
const allowPendingRuntimeVisuals = process.argv.includes('--allow-pending-runtime-visuals');

const requiredFiles = [
  'docs/migration/react-native/PHASE-1A-CLOSURE.md',
  'docs/migration/react-native/evidence/phase1a/BASELINE-MANIFEST.md',
  'docs/migration/react-native/evidence/phase1a/VISUAL-BASELINE.md',
  'docs/migration/react-native/evidence/phase1a/runtime-visual-baseline.json',
  'docs/migration/react-native/evidence/phase1a/phase1a-item4-waiver.json',
  'docs/migration/react-native/evidence/phase1a/brain-domain-golden-baseline.json',
  'docs/migration/react-native/BASELINE-INVENTORY.md',
  'docs/migration/react-native/PARITY-MATRIX.md',
  'docs/migration/react-native/VALIDATION-MATRIX.md',
];

for (const relativePath of requiredFiles) {
  if (!fs.existsSync(path.join(root, relativePath))) {
    failures.push(`missing Phase 1A evidence file: ${relativePath}`);
  }
}

const baselineSha = '7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a';
const phase1a = fs.readFileSync(path.join(root, 'docs/migration/react-native/PHASE-1A-CLOSURE.md'), 'utf8');
const manifest = fs.readFileSync(path.join(root, 'docs/migration/react-native/evidence/phase1a/BASELINE-MANIFEST.md'), 'utf8');
const visual = fs.readFileSync(path.join(root, 'docs/migration/react-native/evidence/phase1a/VISUAL-BASELINE.md'), 'utf8');

for (const [name, text] of [['Phase 1A closure ledger', phase1a], ['baseline manifest', manifest]]) {
  if (!text.includes(baselineSha)) {
    failures.push(`${name} must record the immutable legacy archive SHA-256`);
  }
}

if (!phase1a.includes('Phase 1B — Create the Expo universal foundation')) {
  failures.push('Phase 1A closure ledger must point to the real master-plan Phase 1B next');
}

if (!phase1a.includes('Phase 1I')) {
  failures.push('Phase 1A closure ledger must keep onboarding/profile under master-plan Phase 1I');
}

if (!phase1a.includes('external Git evidence pending')) {
  failures.push('Phase 1A closure ledger must not pretend Git tag/branch evidence exists in ZIP-only handoffs');
}

if (!visual.includes('manual-target') || !visual.includes('current legacy/reference implementation has no manual-target onboarding branch')) {
  failures.push('visual baseline evidence must record the approved manual-target onboarding exception from the current reference implementation');
}

const goldenPath = path.join(root, 'docs/migration/react-native/evidence/phase1a/brain-domain-golden-baseline.json');
const golden = JSON.parse(fs.readFileSync(goldenPath, 'utf8'));
const scenarioIds = new Set((golden.scenarios || []).map((scenario) => scenario.scenarioId));
if (golden.scenarioCount !== 31 || golden.scenarios?.length !== 31 || scenarioIds.size !== 31) {
  failures.push('Brain/domain golden baseline must contain exactly 31 unique scenario contracts');
}
if (golden.sourceArchiveSha256 !== baselineSha) {
  failures.push('Brain/domain golden baseline must point to the immutable legacy archive SHA-256');
}
if (golden.sourceFixtureSha256 !== '3c2b145cebd6d7351ca0e5edf9cd0f221e1fee190415b125138af32c60b6a16a') {
  failures.push('Brain/domain golden baseline fixture fingerprint drifted');
}
if (golden.canonicalEngineTreeSha256 !== '8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f') {
  failures.push('Brain/domain canonical engine tree fingerprint drifted');
}

const screenshotHashes = new Map([
  ['public-about-390x844.png', '02927b6f5fdd50d0eeed7d19bbeb14020a6675d23eb0c3b4a018b717ab733961'],
  ['public-features-390x844.png', '3eec74da54479574d503d2e264247e440f5f3507ceca398fea909340ee7c979d'],
  ['public-pricing-430x932.png', '8c30b3f0e4f98b103eaa89d39a2fbb1a5f89f1262a4822f16bd5a6fcf18d3c41'],
  ['public-about-768x1024.png', '79e7c04b18e8632a6dd6bc719978c1ea6f9e287852841beb77fee80c159e4c74'],
  ['public-features-1440x900.png', 'c9881ce2e8e32781f97941fa6baaa00776bb0df9fb4c3aa48ea688c6c9d69de1'],
  ['public-pricing-1440x900.png', 'ac591632dc80740c94d5a1b150ba79733692dfae425a3cf98e8541811efb05c6'],
]);

for (const [filename, expected] of screenshotHashes) {
  const screenshotPath = path.join(root, 'docs/migration/react-native/evidence/phase1a/screenshots', filename);
  if (!fs.existsSync(screenshotPath)) {
    failures.push(`missing visual baseline screenshot: ${filename}`);
    continue;
  }
  const actual = crypto.createHash('sha256').update(fs.readFileSync(screenshotPath)).digest('hex');
  if (actual !== expected) {
    failures.push(`visual baseline screenshot fingerprint drifted: ${filename}`);
  }
}

const runtimeVisualPath = path.join(root, 'docs/migration/react-native/evidence/phase1a/runtime-visual-baseline.json');
const runtimeVisual = JSON.parse(fs.readFileSync(runtimeVisualPath, 'utf8'));
const runtimeVisualWaiverPath = path.join(root, 'docs/migration/react-native/evidence/phase1a/phase1a-item4-waiver.json');
const runtimeVisualWaiver = JSON.parse(fs.readFileSync(runtimeVisualWaiverPath, 'utf8'));
const expectedRuntimeCaptures = new Map([
  ['login-startup-390x844', [390, 844]],
  ['session-restored-today-430x932', [430, 932]],
  ['onboarding-input-390x844', [390, 844]],
  ['onboarding-measurement-430x932', [430, 932]],
  ['onboarding-recommendation-768x1024', [768, 1024]],
  ['onboarding-welcome-390x844', [390, 844]],
  ['today-390x844', [390, 844]],
  ['today-430x932', [430, 932]],
  ['today-768x1024', [768, 1024]],
  ['today-1440x900', [1440, 900]],
  ['history-390x844', [390, 844]],
  ['quick-log-430x932', [430, 932]],
  ['meals-390x844', [390, 844]],
  ['insights-768x1024', [768, 1024]],
  ['profile-1440x900', [1440, 900]],
  ['premium-430x932', [430, 932]],
  ['more-settings-390x844', [390, 844]],
  ['composer-overlay-390x844', [390, 844]],
  ['date-surface-430x932', [430, 932]],
  ['consent-surface-390x844', [390, 844]],
]);

if (runtimeVisual.schemaVersion !== 1) {
  failures.push('runtime visual baseline manifest must use schemaVersion 1');
}

if (!String(runtimeVisual.sourceRuntime || '').includes('React + Vite + Capacitor')) {
  failures.push('runtime visual baseline must identify the legacy React + Vite + Capacitor reference runtime');
}

if (runtimeVisual.capturePolicy?.syntheticImagesAllowed !== false) {
  failures.push('runtime visual baseline must prohibit synthetic screenshot evidence');
}

if (runtimeVisual.capturePolicy?.applicationCodeModificationForCaptureAllowed !== false) {
  failures.push('runtime visual baseline must prohibit application-code changes made only to facilitate screenshot capture');
}

const manualTargetException = (runtimeVisual.exceptions || []).find((entry) => entry.id === 'onboarding-manual-target');
if (manualTargetException?.disposition !== 'not-applicable-to-current-reference') {
  failures.push('runtime visual baseline must retain the approved manual-target onboarding exception');
}

const runtimeVisualComplete = runtimeVisual.status === 'complete';
const runtimeVisualWaived = runtimeVisual.status === 'waived' && runtimeVisualWaiver.status === 'waived-by-user';

if (runtimeVisualWaiver.schemaVersion !== 1) {
  failures.push('Phase 1A item 4 waiver must use schemaVersion 1');
}
if (runtimeVisualWaiver.status !== 'waived-by-user') {
  failures.push('Phase 1A item 4 waiver must explicitly record waived-by-user status');
}
if (runtimeVisualWaiver.waivedAt !== '2026-09-05') {
  failures.push('Phase 1A item 4 waiver must preserve the approved 2026-09-05 waiver date');
}
if (!String(runtimeVisualWaiver.truthfulness || '').includes('No missing runtime screenshot is marked complete')) {
  failures.push('Phase 1A item 4 waiver must explicitly prohibit relabeling missing runtime screenshots as completed evidence');
}
if (runtimeVisual.waiverEvidence !== 'docs/migration/react-native/evidence/phase1a/phase1a-item4-waiver.json') {
  failures.push('runtime visual baseline must point to the explicit Phase 1A item 4 waiver evidence');
}

if (!runtimeVisualComplete && !runtimeVisualWaived && !visual.includes('Phase 1A item 4 remains INCOMPLETE')) {
  failures.push('visual baseline evidence must retain the Phase 1A item 4 incomplete state while runtime captures are pending and no waiver exists');
}

if (runtimeVisualWaived) {
  if (!visual.includes('WAIVED BY USER')) failures.push('visual baseline evidence must clearly record that Phase 1A item 4 was waived by the user');
  if (!phase1a.includes('**WAIVED BY USER**')) failures.push('Phase 1A closure ledger must clearly record the item 4 user waiver');
  if (visual.includes('Phase 1A item 4 remains INCOMPLETE')) failures.push('visual baseline documentation still marks item 4 incomplete after the explicit waiver');
}

if (runtimeVisualComplete && !allowPendingRuntimeVisuals) {
  if (visual.includes('Phase 1A item 4 remains INCOMPLETE')) {
    failures.push('visual baseline documentation still marks Phase 1A item 4 incomplete after the runtime manifest is complete');
  }
  if (phase1a.includes('| **INCOMPLETE** — public/static captured and runtime capture tooling is ready;')) {
    failures.push('Phase 1A closure ledger still marks item 4 incomplete after the runtime manifest is complete');
  }
}

const runtimeCapturesById = new Map((runtimeVisual.captures || []).map((capture) => [capture.id, capture]));
for (const [id, [width, height]] of expectedRuntimeCaptures) {
  const capture = runtimeCapturesById.get(id);
  if (!capture) {
    failures.push(`runtime visual baseline is missing required capture definition: ${id}`);
    continue;
  }

  if (capture.viewport?.width !== width || capture.viewport?.height !== height) {
    failures.push(`runtime visual baseline viewport drifted for ${id}; expected ${width}x${height}`);
  }

  if (!capture.filename || path.basename(capture.filename) !== capture.filename || !capture.filename.endsWith('.png')) {
    failures.push(`runtime visual baseline filename is invalid for ${id}`);
  }

  if (capture.status !== 'complete') {
    if (!allowPendingRuntimeVisuals && !runtimeVisualWaived) {
      failures.push(`Phase 1A item 4 runtime visual evidence is pending: ${id}`);
    }
    continue;
  }

  if (!/^[a-f0-9]{64}$/.test(String(capture.sha256 || ''))) {
    failures.push(`runtime visual baseline SHA-256 is missing/invalid for ${id}`);
    continue;
  }

  const capturePath = path.join(root, 'docs/migration/react-native/evidence/phase1a/screenshots', capture.filename);
  if (!fs.existsSync(capturePath)) {
    failures.push(`runtime visual baseline screenshot is missing for ${id}: ${capture.filename}`);
    continue;
  }

  const actual = crypto.createHash('sha256').update(fs.readFileSync(capturePath)).digest('hex');
  if (actual !== capture.sha256) {
    failures.push(`runtime visual baseline screenshot fingerprint drifted for ${id}`);
  }
}

if (runtimeCapturesById.size !== expectedRuntimeCaptures.size) {
  failures.push(`runtime visual baseline must define exactly ${expectedRuntimeCaptures.size} approved capture states`);
}

if (!allowPendingRuntimeVisuals && !runtimeVisualWaived) {
  if (runtimeVisual.status !== 'complete') {
    failures.push('Phase 1A item 4 runtime visual baseline status is not complete or explicitly waived');
  }
  if (!runtimeVisual.completedAt) {
    failures.push('Phase 1A item 4 runtime visual baseline completedAt is missing');
  }
}

const baselineInventory = fs.readFileSync(path.join(root, 'docs/migration/react-native/BASELINE-INVENTORY.md'), 'utf8');
for (const expected of ['Verified current manifest: 45 route entries.', '### Indexable public — 29', '### Public utility/noindex — 5', '### Protected/noindex — 11']) {
  if (!baselineInventory.includes(expected)) {
    failures.push(`baseline route inventory is missing expected contract: ${expected}`);
  }
}

const devRules = fs.readFileSync(path.join(root, 'docs/dev-rule/development-session-rules.md'), 'utf8');
if (/Phase 1C feature migration is now authorized[^\n]*onboarding \+ profile fundamentals/i.test(devRules)) {
  failures.push('development-session-rules.md still mislabels onboarding/profile as Phase 1C');
}

const masterPlan = fs.readFileSync(path.join(root, 'docs/migration/react-native/MASTER-PLAN.md'), 'utf8');
for (const phase of [
  'Phase 1A — Freeze, inventory and executable baseline',
  'Phase 1B — Create the Expo universal foundation',
  'Phase 1C — Migrate Brain/domain contracts first',
  'Phase 1D — Data, Firebase and environment abstraction',
  'Phase 1E — Universal design system and UI primitives',
  'Phase 1F — Expo Router and web route architecture',
  'Phase 1G — Public website, SEO and PWA migration',
  'Phase 1H — Authentication/session migration',
  'Phase 1I — Protected feature migration sequence',
  'Phase 1J — Web-only integrations inside the universal repo',
  'Phase 1K — Vercel/build/release pipeline migration',
  'Phase 1L — Continuous native compile gate',
  'Phase 1M — Full parity, cutover and retirement',
]) {
  if (!masterPlan.includes(phase)) {
    failures.push(`MASTER-PLAN.md is missing controlling master-plan phase: ${phase}`);
  }
}

if (failures.length) {
  console.error(`Phase 1A validation failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

if (runtimeVisualWaived) {
  console.log('Phase 1A validation passed with explicit user waiver of item 4 runtime screenshots.');
  console.log('Verified: immutable baseline manifest, 31 Brain/domain golden contracts, route inventory, six public/static screenshots, preserved 20-state runtime capture matrix, explicit waiver evidence, and master-plan phase reconciliation.');
  console.log('No missing authenticated/mobile runtime screenshot is claimed as completed evidence.');
} else if (allowPendingRuntimeVisuals && runtimeVisual.status !== 'complete') {
  console.log('Phase 1A source/evidence structure validation passed with runtime visuals explicitly pending.');
  console.log(`Verified: immutable baseline manifest, 31 Brain/domain golden contracts, route inventory, six public/static screenshots, runtime capture plan, and master-plan phase reconciliation.`);
  console.log('Formal Phase 1A acceptance remains blocked by item 4 authenticated/mobile runtime screenshots.');
} else {
  console.log('Phase 1A validation passed.');
  console.log(`Verified: immutable baseline manifest, 31 Brain/domain golden contracts, route inventory, six public/static screenshots, ${expectedRuntimeCaptures.size} checksum-pinned runtime screenshots, and master-plan phase reconciliation.`);
}
