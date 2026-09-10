import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

for (const file of [
  'app.config.ts',
  'metro.config.cjs',
  'eas.json',
  '.easignore',
  'src/app/_layout.tsx',
  'src/runtime/index.ts',
  'src/platform/serviceAdapter.ts',
  'src/data/contracts/firebaseDataService.ts',
  'src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx',
  'src/features/protected/universal/AuthenticatedWebShell.web.tsx',
  'src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx',
  'src/navigation/routes/routeContract.ts',
  'src/web/seo/routeManifest.js',
  'scripts/validate-expo-public-assets.mjs',
  'scripts/validate-expo-native-prebuild.mjs',
  'scripts/validate-expo-only-forward.mjs',
  'docs/migration/react-native/FOUNDATION-INTEGRATION-GATE.md',
]) {
  if (!exists(file)) fail(`Missing Expo integration owner: ${file}`);
}

for (const retired of ['metro.config.js', 'vite.config.js', 'index.html', 'src/main.jsx', 'src/legacy-app', 'capacitor.config.json']) {
  if (exists(retired)) fail(`Retired forward runtime path must stay absent: ${retired}`);
}

if (exists('ios') || exists('android')) {
  fail('Generated ios/android roots must not be committed in the CNG source-of-truth repository.');
}

const forbiddenRouteImports = [
  '@/stores/',
  '@/lib/firebase/',
  '@capacitor/',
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
        if (source.includes(forbiddenImport)) {
          fail(`${relativePath} directly imports ${forbiddenImport} across the route boundary.`);
        }
      }
      if (source.includes('@/legacy-app/')) {
        fail(`${relativePath} references retired legacy application ownership.`);
      }
      if (relativePath.startsWith('src/app/(public)/') && source.includes('@/features/') && !source.includes('@/features/public/universal/')) {
        fail(`${relativePath} bypasses the public universal feature boundary.`);
      }
    }
  };
  visit(routeRoot);
} else {
  fail('Missing Expo Router src/app route tree.');
}

for (const ignoreFile of ['.easignore', '.gitignore']) {
  if (!exists(ignoreFile)) continue;
  const ignoreLines = new Set(read(ignoreFile).split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
  for (const entry of ['/ios', '/android']) {
    if (!ignoreLines.has(entry)) fail(`${ignoreFile} must include ${entry} for CNG ownership.`);
  }
}

if (exists('package.json')) {
  const pkg = JSON.parse(read('package.json'));
  const scripts = pkg.scripts || {};
  for (const script of [
    'expo:forward:validate',
    'expo:assets:validate',
    'expo:native:prebuild:validate',
    'expo:integration:source:validate',
    'expo:integration:gate',
    'web:build',
    'web:preview',
  ]) {
    if (!scripts[script]) fail(`package.json is missing ${script}.`);
  }
  if (scripts.dev !== 'expo start --web') fail('npm run dev must be Expo-owned.');
  if (scripts.build !== 'node ./scripts/build-expo-web.mjs') fail('npm run build must be Expo-owned.');
  if (scripts.preview !== 'node ./scripts/serve-static-web.mjs') fail('npm run preview must serve Expo output.');
  if (scripts['expo:native:prebuild:validate'] !== 'node ./scripts/validate-expo-native-prebuild.mjs') {
    fail('expo:native:prebuild:validate must use the isolated repo-owned CNG validator.');
  }
  const directPrebuildScripts = Object.entries(scripts).filter(([name, command]) => name !== 'expo:native:prebuild:validate' && /(?:^|\s)expo\s+prebuild(?:\s|$)/.test(String(command)));
  for (const [name] of directPrebuildScripts) fail(`Unsafe direct Expo prebuild command exists in package script ${name}.`);
}

if (exists('vercel.json') && exists('vercel.expo-preview.json')) {
  const productionVercel = JSON.parse(read('vercel.json'));
  const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
  for (const [name, config] of [['production', productionVercel], ['preview', previewVercel]]) {
    if (config.buildCommand !== 'npm run web:build') fail(`${name} Vercel config must use npm run web:build.`);
    if (config.outputDirectory !== 'dist') fail(`${name} Vercel config must publish dist.`);
  }
}

if (failures.length) {
  console.error(`Expo cross-foundation integration source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo cross-foundation integration source validation passed.');
console.log('Verified: Expo-only route/build ownership, platform/data boundaries, CNG source ownership, and production/preview Expo web deployment configuration.');
