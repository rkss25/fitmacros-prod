import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

const requiredFiles = [
  'app.config.ts',
  'metro.config.cjs',
  'eas.json',
  '.easignore',
  'src/app/_layout.tsx',
  'src/navigation/RoutePlaceholder.tsx',
  'src/runtime/index.ts',
  'src/platform/serviceAdapter.ts',
  'src/data/contracts/firebaseDataService.ts',
  'scripts/validate-expo-public-assets.mjs',
  'scripts/validate-expo-native-prebuild.mjs',
  'docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md',
];
for (const file of requiredFiles) if (!exists(file)) fail(`Missing Phase 1B.6 integration-gate file: ${file}`);

if (exists('metro.config.js')) fail('Superseded metro.config.js must not coexist with metro.config.cjs.');
const legacyIosPresent = exists('ios');
const legacyAndroidPresent = exists('android');
if (legacyIosPresent !== legacyAndroidPresent) fail('Legacy native reference directories must either both remain before CNG ownership transfer or both be absent after transfer.');

if (exists('src/main.jsx')) {
  const main = read('src/main.jsx');
  if (!main.includes("./legacy-app/App.jsx") && !main.includes("./legacy-app/App")) {
    fail('Legacy Vite entry must continue booting src/legacy-app/App.jsx during Phase 1B.6.');
  }
}

const forbiddenRouteImports = [
  '@/features/',
  '@/stores/',
  '@/lib/firebase/',
  '@/platform/',
  '@/data/',
  '@/runtime/',
  '@capacitor/',
  'firebase/',
  'react-native-firebase',
];
const routeRoot = path.join(root, 'src', 'app');
if (fs.existsSync(routeRoot)) {
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(absolutePath);
        continue;
      }
      if (!/\.tsx?$/.test(entry.name)) continue;
      const relativePath = path.relative(root, absolutePath).split(path.sep).join('/');
      const source = fs.readFileSync(absolutePath, 'utf8');
      for (const forbiddenImport of forbiddenRouteImports) {
        if (source.includes(forbiddenImport)) fail(`${relativePath} prematurely imports ${forbiddenImport} during the foundation-only gate.`);
      }
      if (!relativePath.endsWith('/_layout.tsx') && !relativePath.endsWith('/+html.tsx') && !relativePath.endsWith('/+not-found.tsx')) {
        if (!source.includes('RoutePlaceholder')) fail(`${relativePath} is no longer a routing placeholder; feature migration must not begin in Phase 1B.6.`);
      }
    }
  };
  visit(routeRoot);
} else {
  fail('Missing Expo Router src/app route tree.');
}

if (exists('.easignore')) {
  const ignoreLines = new Set(read('.easignore').split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
  for (const entry of ['/ios', '/android']) if (!ignoreLines.has(entry)) fail(`.easignore must exclude ${entry} so EAS/CNG never consumes committed/generated native roots.`);
}
if (exists('.gitignore')) {
  const ignoreLines = new Set(read('.gitignore').split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
  for (const entry of ['/ios', '/android']) if (!ignoreLines.has(entry)) fail(`.gitignore must ignore ${entry} because Expo CNG owns generated native roots.`);
}

if (exists('package.json')) {
  const pkg = JSON.parse(read('package.json'));
  const scripts = pkg.scripts || {};
  const expectedScripts = [
    'expo:assets:validate',
    'expo:native:prebuild:validate',
    'expo:integration:source:validate',
    'expo:integration:gate',
  ];
  for (const script of expectedScripts) if (!scripts[script]) fail(`package.json is missing ${script}.`);
  if (scripts['expo:native:prebuild:validate'] !== 'node ./scripts/validate-expo-native-prebuild.mjs') {
    fail('expo:native:prebuild:validate must use the isolated repo-owned validation script rather than direct in-place prebuild.');
  }
  const directPrebuildScripts = Object.entries(scripts).filter(([name, command]) => name !== 'expo:native:prebuild:validate' && /(?:^|\s)expo\s+prebuild(?:\s|$)/.test(String(command)));
  for (const [name] of directPrebuildScripts) fail(`Unsafe direct Expo prebuild command exists in package script ${name}.`);
}

if (exists('vercel.json') && exists('vercel.expo-preview.json')) {
  const productionVercel = JSON.parse(read('vercel.json'));
  const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
  if (previewVercel.buildCommand !== 'npm run expo:web:build') fail('Expo preview Vercel configuration must still use npm run expo:web:build.');
  if (productionVercel.buildCommand === 'npm run expo:web:build') fail('Production vercel.json must remain on the legacy Vite path until explicit cutover.');
}

if (failures.length) {
  console.error(`Expo Phase 1B.6 foundation integration source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo cross-foundation integration source validation passed. No unauthorized product feature migration was detected.');
