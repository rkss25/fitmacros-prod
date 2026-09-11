import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const expoBin = process.platform === 'win32'
  ? path.join(root, 'node_modules', '.bin', 'expo.cmd')
  : path.join(root, 'node_modules', '.bin', 'expo');

const APP_VERSION = '1.0.0';
const IOS_BUILD_NUMBER = '1';
const ANDROID_VERSION_CODE = 1;

const variants = {
  development: {
    name: 'fitmacros dev',
    applicationId: 'app.fitmacros.app.dev',
    scheme: 'fitmacros-dev',
    updateChannel: 'development',
  },
  preview: {
    name: 'fitmacros preview',
    applicationId: 'app.fitmacros.app.preview',
    scheme: 'fitmacros-preview',
    updateChannel: 'preview',
  },
  production: {
    name: 'fitmacros',
    applicationId: 'app.fitmacros.app',
    scheme: 'fitmacros',
    updateChannel: 'production',
  },
};

const failures = [];
const fail = (message) => failures.push(message);

for (const [variantName, expected] of Object.entries(variants)) {
  const result = spawnSync(expoBin, ['config', '--type', 'public', '--json'], {
    cwd: root,
    encoding: 'utf8',
    env: {
      ...process.env,
      EXPO_NO_TELEMETRY: '1',
      FITMACROS_APP_VARIANT: variantName,
    },
    maxBuffer: 10 * 1024 * 1024,
  });

  if (result.status !== 0) {
    fail(`${variantName}: expo config failed with status ${result.status ?? 'unknown'}: ${String(result.stderr || result.stdout || '').trim()}`);
    continue;
  }

  let config;
  try {
    config = JSON.parse(result.stdout);
  } catch (error) {
    fail(`${variantName}: Expo config output was not valid JSON (${error.message}).`);
    continue;
  }

  if (config.name !== expected.name) fail(`${variantName}: expected app name ${expected.name}, got ${config.name ?? 'missing'}.`);
  if (config.version !== APP_VERSION) fail(`${variantName}: expected app version ${APP_VERSION}, got ${config.version ?? 'missing'}.`);
  if (config.runtimeVersion?.policy !== 'appVersion') fail(`${variantName}: runtimeVersion.policy must be appVersion.`);
  if (config.ios?.bundleIdentifier !== expected.applicationId) fail(`${variantName}: expected iOS bundle id ${expected.applicationId}, got ${config.ios?.bundleIdentifier ?? 'missing'}.`);
  if (config.ios?.buildNumber !== IOS_BUILD_NUMBER) fail(`${variantName}: expected iOS build number ${IOS_BUILD_NUMBER}, got ${config.ios?.buildNumber ?? 'missing'}.`);
  if (config.android?.package !== expected.applicationId) fail(`${variantName}: expected Android package ${expected.applicationId}, got ${config.android?.package ?? 'missing'}.`);
  if (config.android?.versionCode !== ANDROID_VERSION_CODE) fail(`${variantName}: expected Android version code ${ANDROID_VERSION_CODE}, got ${config.android?.versionCode ?? 'missing'}.`);
  if (config.scheme !== expected.scheme) fail(`${variantName}: expected scheme ${expected.scheme}, got ${config.scheme ?? 'missing'}.`);
  if (config.extra?.appVariant !== variantName) fail(`${variantName}: expected extra.appVariant=${variantName}, got ${config.extra?.appVariant ?? 'missing'}.`);
  if (config.extra?.updateChannel !== expected.updateChannel) fail(`${variantName}: expected extra.updateChannel=${expected.updateChannel}, got ${config.extra?.updateChannel ?? 'missing'}.`);
  if (variantName === 'development') {
    if (config.ios?.googleServicesFile !== './config/firebase/development/GoogleService-Info.plist') {
      fail(`${variantName}: development iOS Firebase config path is missing or incorrect.`);
    }
    if (config.android?.googleServicesFile !== './config/firebase/development/google-services.json') {
      fail(`${variantName}: development Android Firebase config path is missing or incorrect.`);
    }
  } else {
    if (config.ios?.googleServicesFile) fail(`${variantName}: Firebase iOS config must not borrow the development plist.`);
    if (config.android?.googleServicesFile) fail(`${variantName}: Firebase Android config must not borrow the development json.`);
  }
  if (config.web?.bundler !== 'metro') fail(`${variantName}: web bundler must remain metro.`);
  if (config.web?.output !== 'static') fail(`${variantName}: web output must remain static.`);
}

if (failures.length) {
  console.error(`Expo application variant validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo application variant validation passed for development, preview, and production identities, native versions, and runtime/update policy.');
