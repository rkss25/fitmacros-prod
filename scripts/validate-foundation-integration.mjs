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
        const approvedPhase1HRuntimeRoot = forbiddenImport === '@/runtime/'
          && relativePath === 'src/app/_layout.tsx'
          && source.includes('@/runtime/auth/AuthSessionProvider');
        if (source.includes(forbiddenImport) && !approvedPhase1HRuntimeRoot) {
          fail(`${relativePath} directly imports ${forbiddenImport} across the foundation boundary.`);
        }
      }
      const isLayoutOrSpecial = relativePath.endsWith('/_layout.tsx') || relativePath.endsWith('/_layout.web.tsx') || relativePath.endsWith('/_layout.native.tsx') || relativePath.endsWith('/+html.tsx') || relativePath.endsWith('/+not-found.tsx');
      if (!isLayoutOrSpecial) {
        const isPublicRoute = relativePath.startsWith('src/app/(public)/');
        if (isPublicRoute) {
          const validPublicOwner = source.includes('RoutePlaceholder') || source.includes('@/features/public/universal/PublicRouteScreen');
          if (!validPublicOwner) fail(`${relativePath} must remain routed through the foundation placeholder or the approved Phase 1G public boundary.`);
        } else {
          const validPhase1HAuthOwner = relativePath === 'src/app/(auth)/login.tsx'
            && source.includes('@/features/auth/universal/AuthLoginScreen');
          const validPhase1IAuthenticatedFeatureOwner = (
            relativePath.startsWith('src/app/(onboarding)/')
            || relativePath.startsWith('src/app/(protected)/')
          ) && source.includes('@/features/protected/universal/AuthenticatedFeatureRouteScreen');
          if (!source.includes('RoutePlaceholder') && !validPhase1HAuthOwner && !validPhase1IAuthenticatedFeatureOwner) {
            fail(`${relativePath} is no longer a routing placeholder before its approved feature migration phase.`);
          }
        }
      }
      const validPhase1HAuthOwner = relativePath === 'src/app/(auth)/login.tsx'
        && source.includes('@/features/auth/universal/AuthLoginScreen');
      const validPhase1IAuthenticatedFeatureOwner = (
        relativePath.startsWith('src/app/(onboarding)/')
        || relativePath.startsWith('src/app/(protected)/')
      ) && source.includes('@/features/protected/universal/AuthenticatedFeatureRouteScreen');
      const validPhase1IAuthenticatedWebLayout = (
        relativePath === 'src/app/(onboarding)/_layout.web.tsx'
        || relativePath === 'src/app/(protected)/_layout.web.tsx'
      ) && source.includes('@/features/protected/universal/AuthenticatedFeatureRuntime.web');
      if (
        source.includes('@/features/')
        && !relativePath.startsWith('src/app/(public)/')
        && !validPhase1HAuthOwner
        && !validPhase1IAuthenticatedFeatureOwner
        && !validPhase1IAuthenticatedWebLayout
      ) {
        fail(`${relativePath} imports feature UI before its approved feature migration phase.`);
      }
      if (relativePath.startsWith('src/app/(public)/') && source.includes('@/features/') && !source.includes('@/features/public/universal/')) {
        fail(`${relativePath} bypasses the approved Phase 1G universal public feature boundary.`);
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
  const cutoverEvidence = exists('docs/migration/react-native/evidence/phase1m/cutover-evidence.json')
    ? JSON.parse(read('docs/migration/react-native/evidence/phase1m/cutover-evidence.json'))
    : {};
  const cutoverApproved = cutoverEvidence?.gates?.explicitCutoverApproval?.status === 'passed';
  if (previewVercel.buildCommand !== 'npm run web:build') fail('Expo preview Vercel configuration must use the Phase 1K linear npm run web:build owner.');
  if (cutoverApproved) {
    if (productionVercel.buildCommand !== 'npm run web:build' || productionVercel.outputDirectory !== 'dist') fail('Approved production vercel.json must use the Expo/React Native Web dist pipeline.');
  } else if (productionVercel.buildCommand === 'npm run web:build' || productionVercel.buildCommand === 'npm run expo:web:build') {
    fail('Production vercel.json must remain on the legacy Vite path until explicit cutover.');
  }
}

if (failures.length) {
  console.error(`Expo Phase 1B.6 foundation integration source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo cross-foundation integration source validation passed. Approved public/auth/protected migration boundaries remain isolated and no unauthorized route-layer provider leakage was detected.');
