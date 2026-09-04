import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const keepTemp = process.env.FITMACROS_KEEP_EXPO_PREBUILD_TEMP === '1';
const failures = [];
const fail = (message) => failures.push(message);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

const expoBin = process.platform === 'win32'
  ? path.join(root, 'node_modules', '.bin', 'expo.cmd')
  : path.join(root, 'node_modules', '.bin', 'expo');

if (!exists('node_modules')) fail('node_modules is missing. Run npm ci before the isolated Expo native prebuild validation.');
if (!fs.existsSync(expoBin)) fail('Local Expo CLI binary is missing. Run npm ci before the isolated Expo native prebuild validation.');
if (!exists('app.config.ts')) fail('app.config.ts is missing.');
if (!exists('package.json')) fail('package.json is missing.');
if (exists('metro.config.js')) fail('Superseded metro.config.js is present. The migration foundation must use metro.config.cjs only.');

const legacyIosPresent = exists('ios');
const legacyAndroidPresent = exists('android');
if (legacyIosPresent !== legacyAndroidPresent) {
  fail('Legacy native reference state is inconsistent: ios/ and android/ must either both remain before ownership transfer or both be absent after CNG ownership transfer.');
}

const easIgnore = exists('.easignore') ? read('.easignore') : '';
for (const requiredIgnore of ['/ios', '/android']) {
  if (!easIgnore.split(/\r?\n/).map((line) => line.trim()).includes(requiredIgnore)) {
    fail(`.easignore must contain ${requiredIgnore} so EAS/CNG never consumes legacy/generated native roots.`);
  }
}

const gitIgnore = exists('.gitignore') ? read('.gitignore') : '';
for (const requiredIgnore of ['/ios', '/android']) {
  if (!gitIgnore.split(/\r?\n/).map((line) => line.trim()).includes(requiredIgnore)) {
    fail(`.gitignore must contain ${requiredIgnore} because Expo CNG owns generated native roots.`);
  }
}

function hashDirectory(relativeDir) {
  const absoluteDir = path.join(root, relativeDir);
  const hash = crypto.createHash('sha256');
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const absolutePath = path.join(directory, entry.name);
      const relativePath = path.relative(absoluteDir, absolutePath).split(path.sep).join('/');
      if (entry.isDirectory()) {
        visit(absolutePath);
      } else if (entry.isFile()) {
        hash.update(relativePath);
        hash.update('\0');
        hash.update(fs.readFileSync(absolutePath));
        hash.update('\0');
      }
    }
  };
  visit(absoluteDir);
  return hash.digest('hex');
}

if (failures.length) {
  console.error('Expo isolated native prebuild validation could not start:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

const legacyIosHashBefore = legacyIosPresent ? hashDirectory('ios') : null;
const legacyAndroidHashBefore = legacyAndroidPresent ? hashDirectory('android') : null;
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-expo-prebuild-'));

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
  'src',
  'public',
];

try {
  for (const entry of copyEntries) {
    const source = path.join(root, entry);
    if (!fs.existsSync(source)) continue;
    const target = path.join(tempRoot, entry);
    fs.cpSync(source, target, { recursive: true, force: true });
  }

  fs.symlinkSync(path.join(root, 'node_modules'), path.join(tempRoot, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');

  const result = spawnSync(expoBin, ['prebuild', '--clean', '--no-install'], {
    cwd: tempRoot,
    encoding: 'utf8',
    env: {
      ...process.env,
      CI: '1',
      EXPO_NO_TELEMETRY: '1',
      FITMACROS_APP_VARIANT: 'production',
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

  const collectText = (directory) => {
    const chunks = [];
    const visit = (current) => {
      if (!fs.existsSync(current)) return;
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const absolutePath = path.join(current, entry.name);
        if (entry.isDirectory()) visit(absolutePath);
        else if (entry.isFile() && /\.(?:gradle|kts|xml|plist|pbxproj|xcconfig|json|java|kt|swift)$/.test(entry.name)) {
          try { chunks.push(fs.readFileSync(absolutePath, 'utf8')); } catch { /* binary/unreadable files are irrelevant */ }
        }
      }
    };
    visit(directory);
    return chunks.join('\n');
  };

  if (fs.existsSync(generatedIos)) {
    const iosText = collectText(generatedIos);
    if (!iosText.includes('app.fitmacros.app')) fail('Generated isolated production iOS project does not contain bundle identifier app.fitmacros.app.');
  }
  if (fs.existsSync(generatedAndroid)) {
    const androidText = collectText(generatedAndroid);
    if (!androidText.includes('app.fitmacros.app')) fail('Generated isolated production Android project does not contain package/application id app.fitmacros.app.');
  }

  if (legacyIosPresent) {
    const legacyIosHashAfter = hashDirectory('ios');
    const legacyAndroidHashAfter = hashDirectory('android');
    if (legacyIosHashBefore !== legacyIosHashAfter) fail('Legacy committed ios/ reference project changed during isolated Expo prebuild validation.');
    if (legacyAndroidHashBefore !== legacyAndroidHashAfter) fail('Legacy committed android/ reference project changed during isolated Expo prebuild validation.');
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

if (legacyIosPresent) {
  console.log('Expo isolated native prebuild validation passed. CNG generated clean production native projects outside the committed Capacitor reference directories, which remained byte-for-byte unchanged.');
} else {
  console.log('Expo isolated native prebuild validation passed. CNG generated clean production native projects from configuration with no committed native roots in the migration branch.');
}
