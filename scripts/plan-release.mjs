#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith('--')));
const explicitPaths = args.filter((arg) => !arg.startsWith('--'));

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(2);
}

function normalizePath(value) {
  return String(value || '')
    .trim()
    .replace(/^\.\//, '')
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/');
}

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function readStdin() {
  try {
    if (process.stdin.isTTY) return [];
    return fs.readFileSync(0, 'utf8').split(/\r?\n/).map(normalizePath).filter(Boolean);
  } catch {
    return [];
  }
}

function readGitChangedPaths() {
  try {
    const output = execFileSync('git', ['diff', '--name-only', 'HEAD'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return output.split(/\r?\n/).map(normalizePath).filter(Boolean);
  } catch {
    fail('Unable to read git changes. Pass paths directly or pipe a path list with --stdin.');
  }
}

const paths = unique(
  flags.has('--git')
    ? readGitChangedPaths()
    : flags.has('--stdin')
      ? readStdin()
      : explicitPaths.map(normalizePath)
);

const categories = {
  functions: [],
  firestoreRules: [],
  firestoreIndexes: [],
  storageRules: [],
  firebaseConfig: [],
  web: [],
  universal: [],
  nativeSource: [],
  nativeConfig: [],
  dependencies: [],
  env: [],
  tests: [],
  docs: [],
  scripts: [],
};

function add(category, filePath) {
  categories[category].push(filePath);
}

function isTestPath(filePath) {
  return /(^|\/)(?:tests?|__tests__)(\/|$)/.test(filePath)
    || /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(filePath);
}

function isNativeOnlySource(filePath) {
  return /\.(?:native|ios|android)\.[cm]?[jt]sx?$/.test(filePath)
    || filePath.startsWith('src/platform/native/');
}

function isWebOnlySource(filePath) {
  return /\.web\.[cm]?[jt]sx?$/.test(filePath)
    || filePath.startsWith('src/web/');
}

for (const filePath of paths) {
  if (isTestPath(filePath)) add('tests', filePath);

  if (filePath.startsWith('functions/')) add('functions', filePath);
  if (filePath === 'firestore.rules') add('firestoreRules', filePath);
  if (filePath === 'firebase.indexes.json') add('firestoreIndexes', filePath);
  if (filePath === 'storage.rules') add('storageRules', filePath);
  if (filePath === 'firebase.json' || filePath === '.firebaserc') add('firebaseConfig', filePath);

  if (filePath.startsWith('src/') && !isTestPath(filePath)) {
    if (isNativeOnlySource(filePath)) add('nativeSource', filePath);
    else if (isWebOnlySource(filePath)) add('web', filePath);
    else add('universal', filePath);
  }

  if (filePath.startsWith('public/') || filePath === 'vercel.expo-preview.json') add('web', filePath);

  if (['app.config.ts', 'metro.config.cjs', 'eas.json'].includes(filePath)) {
    add('nativeConfig', filePath);
    if (filePath === 'app.config.ts') add('web', filePath);
  }

  if (filePath.startsWith('ios/') || filePath.startsWith('android/')) add('nativeConfig', filePath);

  if ([
    '.nvmrc',
    'package.json',
    'package-lock.json',
    'functions/package.json',
    'functions/package-lock.json',
  ].includes(filePath)) {
    add('dependencies', filePath);
  }

  if (
    filePath === '.env'
    || filePath.startsWith('.env.')
    || filePath === 'functions/.env'
    || filePath.startsWith('functions/.env.')
  ) {
    add('env', filePath);
  }

  if (
    filePath.startsWith('docs/')
    || ['README.md', 'CHANGELOG.md', 'DELETIONS.md', 'AGENTS.md'].includes(filePath)
  ) {
    add('docs', filePath);
  }

  if (filePath.startsWith('scripts/')) add('scripts', filePath);
}

for (const key of Object.keys(categories)) categories[key] = unique(categories[key]);

const hasClientEnvChange = categories.env.some((filePath) => !filePath.startsWith('functions/'));
const hasFunctionsEnvChange = categories.env.some((filePath) => filePath.startsWith('functions/'));
const hasRuntimeWebChange = Boolean(categories.web.length || categories.universal.length || categories.dependencies.length || hasClientEnvChange);
const hasNativeRuntimeChange = Boolean(categories.nativeSource.length || categories.universal.length || hasClientEnvChange);
const hasNativeBinaryChange = Boolean(categories.nativeConfig.length || categories.dependencies.length);
const hasFirebaseBackendChange = Boolean(categories.functions.length || categories.firebaseConfig.length || hasFunctionsEnvChange);
const hasFirebaseFullChange = Boolean(categories.storageRules.length);
const hasFirestoreOnlyChange = Boolean(
  (categories.firestoreRules.length || categories.firestoreIndexes.length)
  && !hasFirebaseBackendChange
  && !hasFirebaseFullChange
);

const runtimeCategories = [
  categories.functions,
  categories.firestoreRules,
  categories.firestoreIndexes,
  categories.storageRules,
  categories.firebaseConfig,
  categories.web,
  categories.universal,
  categories.nativeSource,
  categories.nativeConfig,
  categories.dependencies,
  categories.env,
];

const needs = {
  firebaseFull: hasFirebaseFullChange,
  firebaseBackend: hasFirebaseBackendChange,
  firestoreOnly: hasFirestoreOnlyChange,
  vercelDeploy: hasRuntimeWebChange,
  nativeBuild: hasNativeBinaryChange,
  nativeValidation: hasNativeRuntimeChange || hasNativeBinaryChange,
  easUpdateCandidate: hasNativeRuntimeChange && !hasNativeBinaryChange,
  dependencyInstall: Boolean(categories.dependencies.length),
  noDeploy: Boolean(paths.length) && runtimeCategories.every((group) => group.length === 0),
};

function bullet(title, files) {
  if (!files.length) return [];
  return [`${title}:`, ...files.map((filePath) => `  - ${filePath}`)];
}

function printText() {
  console.log('fitmacros release plan');
  console.log('======================');

  if (!paths.length) {
    console.log('No changed files were provided. Pass paths directly, pipe with --stdin, or use --git in a git checkout.');
    return;
  }

  console.log(`Changed files analyzed: ${paths.length}`);
  console.log('');
  console.log('Deployment decision:');
  console.log(`- Firestore rules/indexes deploy: ${needs.firestoreOnly ? 'YES' : needs.firebaseBackend || needs.firebaseFull ? 'covered by broader Firebase deploy' : 'No'}`);
  console.log(`- Firebase backend deploy: ${needs.firebaseBackend && !needs.firebaseFull ? 'YES' : needs.firebaseFull ? 'covered by full Firebase deploy' : 'No'}`);
  console.log(`- Full Firebase deploy: ${needs.firebaseFull ? 'YES' : 'No'}`);
  console.log(`- Vercel web deploy: ${needs.vercelDeploy ? 'YES' : 'No'}`);
  console.log(`- Native binary/build required: ${needs.nativeBuild ? 'YES' : 'No'}`);
  console.log(`- Native validation required: ${needs.nativeValidation ? 'YES' : 'No'}`);
  console.log(`- EAS Update candidate: ${needs.easUpdateCandidate ? 'YES - eligibility only; never auto-publish' : 'No'}`);
  console.log(`- Dependency install required: ${needs.dependencyInstall ? 'YES' : 'No'}`);
  console.log(`- No runtime deploy: ${needs.noDeploy ? 'YES' : 'No'}`);

  console.log('');
  console.log('Recommended validation:');
  console.log('  npm run validate');
  if (needs.vercelDeploy) console.log('  npm run web:build');
  if (needs.nativeValidation) console.log('  npm run migration:phase1l:validate');
  if (needs.nativeBuild) {
    console.log('  npm run native:doctor');
    console.log('  npm run native:prebuild:clean');
    console.log('  npm run native:compile:ios');
    console.log('  npm run native:compile:android');
  }

  if (needs.firebaseFull) {
    console.log('');
    console.log('Firebase command:');
    console.log('  bash scripts/deploy-firebase-full.sh fitmacros-219b1');
  } else if (needs.firebaseBackend) {
    console.log('');
    console.log('Firebase command:');
    console.log('  bash scripts/deploy-firebase-backend.sh fitmacros-219b1');
  } else if (needs.firestoreOnly) {
    console.log('');
    console.log('Firebase command:');
    console.log('  bash scripts/deploy-firestore.sh fitmacros-219b1');
  }

  if (needs.easUpdateCandidate) {
    console.log('');
    console.log('EAS Update note:');
    console.log('  This is classification only. Do not publish an OTA update until runtimeVersion/channel policy and release approval are established.');
  }

  const grouped = [
    ...bullet('Functions', categories.functions),
    ...bullet('Firestore rules', categories.firestoreRules),
    ...bullet('Firestore indexes', categories.firestoreIndexes),
    ...bullet('Storage rules', categories.storageRules),
    ...bullet('Firebase config', categories.firebaseConfig),
    ...bullet('Web-only', categories.web),
    ...bullet('Universal runtime', categories.universal),
    ...bullet('Native JS/TS', categories.nativeSource),
    ...bullet('Native config/dependency surface', categories.nativeConfig),
    ...bullet('Dependencies', categories.dependencies),
    ...bullet('Tests', categories.tests),
    ...bullet('Docs', categories.docs),
    ...bullet('Scripts', categories.scripts),
    ...bullet('Environment files', categories.env),
  ];

  if (grouped.length) {
    console.log('');
    console.log('Classified changes:');
    console.log(grouped.join('\n'));
  }
}

if (flags.has('--json')) console.log(JSON.stringify({ paths, categories, needs }, null, 2));
else printText();
