import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const failures = [];

const requiredFiles = [
  'docs/migration/react-native/PHASE-1A-CLOSURE.md',
  'docs/migration/react-native/evidence/phase1a/BASELINE-MANIFEST.md',
  'docs/migration/react-native/evidence/phase1a/VISUAL-BASELINE.md',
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

if (!visual.includes('authenticated external capture remains a hard pre-route gate') && !visual.includes('hard pre-route gate')) {
  failures.push('visual baseline evidence must preserve the authenticated screenshot hard gate');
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
  console.error(`Phase 1A closure validation failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Phase 1A source/control closure validation passed.');
console.log('Verified: immutable baseline manifest, 31 Brain/domain golden contracts, route inventory, six public/static visual references, and master-plan phase reconciliation.');
console.log('External safety gates remain explicit: verify the real Git recovery tag before native-project ownership transfer, and capture authenticated route visuals before each presentation migration.');
