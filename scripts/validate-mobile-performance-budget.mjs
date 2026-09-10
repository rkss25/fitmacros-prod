import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const repoRoot = process.cwd();
const webJsDir = path.join(repoRoot, 'dist', '_expo', 'static', 'js', 'web');
const routeChunkPatterns = [
  { id: 'today', match: /^DashboardScreen-.*\.js$/ },
  { id: 'history', match: /^HistoryScreen-.*\.js$/ },
  { id: 'quick-log', match: /^QuickLogScreen-.*\.js$/ },
  { id: 'insights', match: /^InsightsScreen-.*\.js$/ },
  { id: 'meals', match: /^FoodLibraryScreen-.*\.js$/ },
  { id: 'projection', match: /^ProjectionSimulatorScreen-.*\.js$/ },
];

function fail(message) {
  console.error(`Expo web performance validation failed: ${message}`);
  process.exit(1);
}
function read(file) {
  return fs.readFileSync(path.join(repoRoot, file), 'utf8');
}
function gzipSizeKb(file) {
  return zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length / 1024;
}

if (!fs.existsSync(webJsDir)) {
  fail('dist/_expo/static/js/web is missing. Run npm run web:build before npm run performance:validate.');
}

const jsAssets = fs.readdirSync(webJsDir).filter((name) => name.endsWith('.js'));
const entry = jsAssets.find((name) => /^entry-.*\.js$/.test(name));
const common = jsAssets.find((name) => /^__common-.*\.js$/.test(name));
if (!entry) fail('Expo web entry chunk was not found.');
if (!common) fail('Expo web common chunk was not found.');

const rows = [];
for (const [id, name, hardGzipKb] of [
  ['expo-entry', entry, 2500],
  ['expo-common', common, 900],
]) {
  const file = path.join(webJsDir, name);
  const gzipKb = gzipSizeKb(file);
  rows.push({ id, name, gzipKb });
  if (gzipKb > hardGzipKb) fail(`${id} exceeded the temporary Phase 1 hard gzip ceiling: ${gzipKb.toFixed(1)} kB > ${hardGzipKb} kB.`);
}

for (const route of routeChunkPatterns) {
  const name = jsAssets.find((candidate) => route.match.test(candidate));
  if (!name) fail(`Expected Expo route chunk was not found for ${route.id}.`);
  const gzipKb = gzipSizeKb(path.join(webJsDir, name));
  rows.push({ id: route.id, name, gzipKb });
  if (gzipKb > 250) fail(`${route.id} route exceeded the temporary Phase 1 hard gzip ceiling: ${gzipKb.toFixed(1)} kB > 250 kB.`);
}

const navigationProvider = read('src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx');
if (!navigationProvider.includes('router.prefetch') && !navigationProvider.includes('.prefetch')) {
  fail('Expo protected navigation must preload primary protected routes after authenticated startup.');
}
if (!navigationProvider.includes('primaryProtectedTabs')) {
  fail('Primary protected route preloading must be driven by the shared navigation contract.');
}
if (fs.existsSync(path.join(repoRoot, 'vite.config.js')) || fs.existsSync(path.join(repoRoot, 'src/main.jsx'))) {
  fail('Forward performance validation must not depend on retired Vite application ownership.');
}

console.log('Expo web performance validation passed.');
for (const row of rows.sort((a, b) => b.gzipKb - a.gzipKb)) {
  console.log(`- ${row.id}: ${row.gzipKb.toFixed(1)} kB gzip (${row.name})`);
}
