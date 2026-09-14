#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const platform = String(process.argv[2] || '').toLowerCase();
const keepTemp = process.env.FITMACROS_KEEP_NATIVE_COMPILE_TEMP === '1';

if (!['ios', 'android'].includes(platform)) {
  console.error('Usage: node ./scripts/compile-expo-native-development.mjs <ios|android>');
  process.exit(2);
}

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function commandExists(command) {
  const checker = process.platform === 'win32' ? 'where' : 'which';
  return spawnSync(checker, [command], { stdio: 'ignore' }).status === 0;
}

function run(command, args, options = {}) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, {
    cwd: options.cwd || root,
    env: options.env || process.env,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status ?? 'unknown'}.`);
  }
}

if (!exists('node_modules')) {
  console.error('node_modules is missing. Install dependencies before running a native compile gate.');
  process.exit(1);
}

const expoBin = process.platform === 'win32'
  ? path.join(root, 'node_modules', '.bin', 'expo.cmd')
  : path.join(root, 'node_modules', '.bin', 'expo');

if (!fs.existsSync(expoBin)) {
  console.error('Local Expo CLI binary is missing. Install dependencies before running a native compile gate.');
  process.exit(1);
}

if (platform === 'ios') {
  if (process.platform !== 'darwin') {
    console.error('iOS development compilation requires macOS with Xcode and CocoaPods.');
    process.exit(1);
  }
  if (!commandExists('xcodebuild')) {
    console.error('xcodebuild is unavailable. Install/select Xcode before running the iOS compile gate.');
    process.exit(1);
  }
  if (!commandExists('pod')) {
    console.error('CocoaPods is unavailable. Install CocoaPods before running the iOS compile gate.');
    process.exit(1);
  }
}

if (platform === 'android' && !commandExists('java')) {
  console.error('Java is unavailable. Configure the Android development toolchain before running the Android compile gate.');
  process.exit(1);
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), `fitmacros-${platform}-compile-`));
const copyEntries = [
  '.env',
  '.env.development',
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

try {
  for (const entry of copyEntries) {
    const source = path.join(root, entry);
    if (!fs.existsSync(source)) continue;
    fs.cpSync(source, path.join(tempRoot, entry), { recursive: true, force: true });
  }

  fs.symlinkSync(
    path.join(root, 'node_modules'),
    path.join(tempRoot, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir',
  );

  const env = {
    ...process.env,
    CI: '1',
    EXPO_NO_TELEMETRY: '1',
    FITMACROS_APP_VARIANT: 'development',
  };

  run(expoBin, ['prebuild', '--clean', '--no-install', '--platform', platform], {
    cwd: tempRoot,
    env,
  });

  if (platform === 'android') {
    const androidRoot = path.join(tempRoot, 'android');
    const gradlew = process.platform === 'win32'
      ? path.join(androidRoot, 'gradlew.bat')
      : path.join(androidRoot, 'gradlew');

    if (!fs.existsSync(gradlew)) {
      throw new Error('Expo prebuild did not generate the Android Gradle wrapper.');
    }

    if (process.platform !== 'win32') fs.chmodSync(gradlew, 0o755);
    run(gradlew, [':app:assembleDebug', '--no-daemon'], { cwd: androidRoot, env });
  } else {
    const iosRoot = path.join(tempRoot, 'ios');
    run('pod', ['install', '--no-repo-update'], { cwd: iosRoot, env });

    const workspaceName = fs.readdirSync(iosRoot).find((name) => name.endsWith('.xcworkspace'));
    if (!workspaceName) throw new Error('CocoaPods did not produce an iOS .xcworkspace.');

    const workspacePath = path.join(iosRoot, workspaceName);
    const listResult = spawnSync('xcodebuild', ['-list', '-json', '-workspace', workspacePath], {
      cwd: tempRoot,
      env,
      encoding: 'utf8',
    });
    if (listResult.status !== 0) {
      if (listResult.stdout) process.stdout.write(listResult.stdout);
      if (listResult.stderr) process.stderr.write(listResult.stderr);
      throw new Error('Unable to inspect generated iOS workspace schemes.');
    }

    const parsed = JSON.parse(listResult.stdout || '{}');
    const schemes = parsed.workspace?.schemes || parsed.project?.schemes || [];
    const expectedScheme = path.basename(workspaceName, '.xcworkspace');
    if (!schemes.includes(expectedScheme)) {
      throw new Error(
        `Generated iOS workspace is missing the expected application scheme ${expectedScheme}. `
        + `Available schemes: ${schemes.join(', ') || '(none)'}.`,
      );
    }

    run('xcodebuild', [
      '-workspace',
      workspacePath,
      '-scheme',
      expectedScheme,
      '-configuration',
      'Debug',
      '-sdk',
      'iphonesimulator',
      '-destination',
      'generic/platform=iOS Simulator',
      '-derivedDataPath',
      path.join(tempRoot, 'DerivedData'),
      'CODE_SIGNING_ALLOWED=NO',
      'CODE_SIGNING_REQUIRED=NO',
      'build',
    ], { cwd: tempRoot, env });
  }

  console.log(`\nfitmacros ${platform} development compile gate passed in an isolated CNG workspace.`);
} catch (error) {
  console.error(`\nfitmacros ${platform} development compile gate failed:`);
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  if (keepTemp) {
    console.log(`Preserving native compile workspace: ${tempRoot}`);
  } else {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}
