import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const repoRoot = process.cwd();
const distAssetsDir = path.join(repoRoot, 'dist', 'assets');

const budgets = [
  { id: 'app-shell-js', match: /^App-.*\.js$/, gzipKb: 136, required: true, owner: 'app shell' },
  { id: 'react-vendor-js', match: /^react-vendor-.*\.js$/, gzipKb: 65, required: true, owner: 'vendor / React' },
  { id: 'firebase-vendor-js', match: /^firebase-vendor-.*\.js$/, gzipKb: 80, required: true, owner: 'vendor / Firebase Lite' },
  { id: 'charts-vendor-js', match: /^charts-vendor-.*\.js$/, gzipKb: 90, required: true, owner: 'vendor / charts' },
  { id: 'projection-route-js', match: /^ProjectionSimulatorScreen-.*\.js$/, gzipKb: 35, required: true, owner: 'projection route' },
  { id: 'insights-route-js', match: /^InsightsScreen-.*\.js$/, gzipKb: 18, required: true, owner: 'insights route' },
  { id: 'quick-log-route-js', match: /^QuickLogScreen-.*\.js$/, gzipKb: 8, required: true, owner: 'quick log route' },
  { id: 'history-route-js', match: /^HistoryScreen-.*\.js$/, gzipKb: 13, required: true, owner: 'history route' },
  { id: 'dashboard-route-js', match: /^DashboardScreen-.*\.js$/, gzipKb: 8, required: true, owner: 'today route' },
  { id: 'main-css', match: /^index-.*\.css$/, gzipKb: 17, required: true, owner: 'global CSS' },
  { id: 'app-css', match: /^App-.*\.css$/, gzipKb: 16, required: true, owner: 'app shell CSS' },
];

const routeBoundaryChecks = [
  {
    file: 'src/components/layout/AppShell.jsx',
    mustContain: [
      "const DashboardScreen = lazyWithPreload(() =>",
      "const InsightsScreen = lazyWithPreload(() =>",
      "const ProjectionSimulatorScreen = lazyWithPreload(() =>",
      "const heavyPreloadTabs = new Set(['insights', 'projectionSimulator']);",
      'shouldRunPwaHeavyPreload()',
    ],
  },
  {
    file: 'vite.config.js',
    mustContain: ['react-vendor', 'firebase-vendor', 'charts-vendor', 'icons-vendor'],
  },
];

function formatKb(value) {
  return `${value.toFixed(2)} kB`;
}

function gzipSizeKb(buffer) {
  return zlib.gzipSync(buffer, { level: 9 }).length / 1024;
}

function fail(message) {
  console.error(`Mobile performance validation failed: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(distAssetsDir)) {
  fail('dist/assets is missing. Run npm run build before npm run performance:validate.');
}

const assetNames = fs.readdirSync(distAssetsDir).filter((name) => /\.(js|css)$/.test(name));
const rows = [];

for (const budget of budgets) {
  const matches = assetNames.filter((name) => budget.match.test(name));

  if (!matches.length) {
    if (budget.required) {
      fail(`required chunk for ${budget.id} was not found.`);
    }
    continue;
  }

  for (const name of matches) {
    const fullPath = path.join(distAssetsDir, name);
    const buffer = fs.readFileSync(fullPath);
    const rawKb = buffer.length / 1024;
    const gzipKb = gzipSizeKb(buffer);
    rows.push({ ...budget, name, rawKb, gzipKb });

    if (gzipKb > budget.gzipKb) {
      fail(`${budget.id} exceeded gzip budget. ${formatKb(gzipKb)} > ${formatKb(budget.gzipKb)} (${name})`);
    }
  }
}

for (const check of routeBoundaryChecks) {
  const filePath = path.join(repoRoot, check.file);
  if (!fs.existsSync(filePath)) {
    fail(`${check.file} is missing.`);
  }

  const source = fs.readFileSync(filePath, 'utf8');
  for (const expected of check.mustContain) {
    if (!source.includes(expected)) {
      fail(`${check.file} no longer contains required performance boundary: ${expected}`);
    }
  }
}

const appShellSource = fs.readFileSync(path.join(repoRoot, 'src/components/layout/AppShell.jsx'), 'utf8');
if (/from ['"]recharts['"]/.test(appShellSource)) {
  fail('AppShell must not directly import recharts. Keep chart vendor code behind chart routes/components.');
}

if (appShellSource.includes('const allTabs = Object.keys(screenByTab)')) {
  fail('AppShell must not globally preload every authenticated route after startup. Keep preloading contextual and connection-aware.');
}

if (!appShellSource.includes('contextualPreloadTabsByTab')) {
  fail('AppShell must retain contextual route preloading.');
}

const largest = rows
  .sort((a, b) => b.gzipKb - a.gzipKb)
  .map((row) => `${row.id}: ${formatKb(row.gzipKb)} gzip / ${formatKb(row.rawKb)} raw (${row.name}, owner: ${row.owner})`);

console.log('Mobile performance validation passed.');
console.log('Tracked mobile bundle owners:');
for (const line of largest) {
  console.log(`- ${line}`);
}
