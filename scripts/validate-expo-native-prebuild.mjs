import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const keepTemp = process.env.FITMACROS_KEEP_EXPO_PREBUILD_TEMP === '1';
const variantArg = process.argv.find((arg) => arg.startsWith('--variant='));
const requestedVariant = variantArg?.slice('--variant='.length) || process.env.FITMACROS_APP_VARIANT || 'production';
const expectedApplicationIds = {
  development: 'app.fitmacros.app.dev',
  preview: 'app.fitmacros.app.preview',
  production: 'app.fitmacros.app',
};
const expectedApplicationId = expectedApplicationIds[requestedVariant];
const expectedSchemes = {
  development: 'fitmacros-dev',
  preview: 'fitmacros-preview',
  production: 'fitmacros',
};
const expectedScheme = expectedSchemes[requestedVariant];
const failures = [];
const fail = (message) => failures.push(message);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

if (!expectedApplicationId || !expectedScheme) fail(`Unsupported FITMACROS_APP_VARIANT for prebuild validation: ${requestedVariant}.`);

const expoBin = process.platform === 'win32'
  ? path.join(root, 'node_modules', '.bin', 'expo.cmd')
  : path.join(root, 'node_modules', '.bin', 'expo');

if (!exists('node_modules')) fail('node_modules is missing. Run npm ci before isolated Expo native prebuild validation.');
if (!fs.existsSync(expoBin)) fail('Local Expo CLI binary is missing. Run npm ci before isolated Expo native prebuild validation.');
if (!exists('app.config.ts')) fail('app.config.ts is missing.');
if (!exists('package.json')) fail('package.json is missing.');
if (exists('metro.config.js')) fail('Superseded metro.config.js is present. The Expo foundation must use metro.config.cjs only.');
if (exists('ios') || exists('android')) fail('Root ios/ and android/ must remain absent because Expo CNG owns generated native projects.');

const easIgnore = exists('.easignore') ? read('.easignore') : '';
for (const requiredIgnore of ['/ios', '/android']) {
  if (!easIgnore.split(/\r?\n/).map((line) => line.trim()).includes(requiredIgnore)) {
    fail(`.easignore must contain ${requiredIgnore} so EAS/CNG never uploads generated native roots.`);
  }
}

const gitIgnore = exists('.gitignore') ? read('.gitignore') : '';
for (const requiredIgnore of ['/ios', '/android']) {
  if (!gitIgnore.split(/\r?\n/).map((line) => line.trim()).includes(requiredIgnore)) {
    fail(`.gitignore must contain ${requiredIgnore} because Expo CNG owns generated native roots.`);
  }
}

if (failures.length) {
  console.error('Expo isolated native prebuild validation could not start:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `fitmacros-expo-prebuild-${requestedVariant}-`));
const copyEntries = [
  '.easignore',
  '.gitignore',
  'app.config.ts',
  'eas.json',
  'expo-env.d.ts',
  'metro.config.cjs',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'config/firebase',
  'plugins',
  'src',
  'public',
];

const collectText = (directory) => {
  const chunks = [];
  const visit = (current) => {
    if (!fs.existsSync(current)) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const absolutePath = path.join(current, entry.name);
      if (entry.isDirectory()) visit(absolutePath);
      else if (entry.isFile() && /\.(?:gradle|kts|xml|plist|pbxproj|xcconfig|json|java|kt|swift)$/.test(entry.name)) {
        try { chunks.push(fs.readFileSync(absolutePath, 'utf8')); } catch { /* unreadable/binary files are irrelevant */ }
      }
    }
  };
  visit(directory);
  return chunks.join('\n');
};

try {
  for (const entry of copyEntries) {
    const source = path.join(root, entry);
    if (!fs.existsSync(source)) continue;
    fs.cpSync(source, path.join(tempRoot, entry), { recursive: true, force: true });
  }

  fs.symlinkSync(path.join(root, 'node_modules'), path.join(tempRoot, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');

  const result = spawnSync(expoBin, ['prebuild', '--clean', '--no-install'], {
    cwd: tempRoot,
    encoding: 'utf8',
    env: {
      ...process.env,
      CI: '1',
      EXPO_NO_TELEMETRY: '1',
      FITMACROS_APP_VARIANT: requestedVariant,
    },
    maxBuffer: 20 * 1024 * 1024,
  });

  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) fail(`Expo prebuild exited with status ${result.status ?? 'unknown'} in the isolated validation copy.`);

  const generatedIos = path.join(tempRoot, 'ios');
  const generatedAndroid = path.join(tempRoot, 'android');
  if (!fs.existsSync(generatedIos)) fail('Isolated Expo prebuild did not generate ios/.');
  if (!fs.existsSync(generatedAndroid)) fail('Isolated Expo prebuild did not generate android/.');

  if (fs.existsSync(generatedIos)) {
    const iosText = collectText(generatedIos);
    if (!iosText.includes(expectedApplicationId)) {
      fail(`Generated ${requestedVariant} iOS project does not contain bundle identifier ${expectedApplicationId}.`);
    }
  }

  if (fs.existsSync(generatedAndroid)) {
    const androidText = collectText(generatedAndroid);
    if (!androidText.includes(expectedApplicationId)) {
      fail(`Generated ${requestedVariant} Android project does not contain package/application id ${expectedApplicationId}.`);
    }

    const androidManifestPath = path.join(generatedAndroid, 'app', 'src', 'main', 'AndroidManifest.xml');
    if (!fs.existsSync(androidManifestPath)) {
      fail(`Generated ${requestedVariant} Android project is missing app/src/main/AndroidManifest.xml.`);
    } else {
      const androidManifest = fs.readFileSync(androidManifestPath, 'utf8');
      const mainActivityMatch = androidManifest.match(/<activity\b[^>]*android:name=["'][^"']*MainActivity["'][^>]*>[\s\S]*?<\/activity>/);
      const mainActivityManifest = mainActivityMatch?.[0] || '';
      if (!mainActivityManifest) {
        fail(`Generated ${requestedVariant} Android manifest does not contain MainActivity.`);
      } else {
        if (!/android:launchMode=["']singleTop["']/.test(mainActivityManifest)) {
          fail(`Generated ${requestedVariant} Android MainActivity does not preserve RevenueCat-safe android:launchMode="singleTop".`);
        }
        if (!mainActivityManifest.includes(`android:scheme="${expectedScheme}"`) && !mainActivityManifest.includes(`android:scheme='${expectedScheme}'`)) {
          fail(`Generated ${requestedVariant} Android MainActivity does not contain the expected custom URI scheme ${expectedScheme}.`);
        }
        if (!mainActivityManifest.includes('android.intent.action.VIEW') || !mainActivityManifest.includes('android.intent.category.DEFAULT') || !mainActivityManifest.includes('android.intent.category.BROWSABLE')) {
          fail(`Generated ${requestedVariant} Android MainActivity is missing the VIEW/DEFAULT/BROWSABLE deep-link intent contract.`);
        }
      }
    }
  }
} finally {
  if (keepTemp) {
    console.log(`Preserving isolated Expo prebuild workspace for inspection: ${tempRoot}`);
  } else {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

if (failures.length) {
  console.error(`Expo isolated native prebuild validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Expo isolated native prebuild validation passed for ${requestedVariant}. CNG generated clean iOS/Android projects with ${expectedApplicationId}, RevenueCat-safe Android singleTop launch mode, custom scheme ${expectedScheme}, and no generated native roots were committed.`);
