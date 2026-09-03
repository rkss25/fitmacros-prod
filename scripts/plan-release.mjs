#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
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

function readStdin() {
  try {
    if (process.stdin.isTTY) return [];
    const text = fs.readFileSync(0, 'utf8');
    return text.split(/\r?\n/).map(normalizePath).filter(Boolean);
  } catch {
    return [];
  }
}

function readGitChangedPaths() {
  try {
    const output = execFileSync('git', ['diff', '--name-only', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return output.split(/\r?\n/).map(normalizePath).filter(Boolean);
  } catch {
    fail('Unable to read git changes. Pass file paths directly or pipe a path list into npm run release:plan -- --stdin.');
  }
}

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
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
  frontend: [],
  native: [],
  docs: [],
  scripts: [],
  dependencies: [],
  env: [],
};

function add(category, filePath) {
  categories[category].push(filePath);
}

for (const filePath of paths) {
  if (!filePath) continue;

  if (filePath === 'functions/package.json' || filePath === 'functions/package-lock.json' || filePath.startsWith('functions/')) {
    add('functions', filePath);
  }

  if (filePath === 'firestore.rules') add('firestoreRules', filePath);
  if (filePath === 'firebase.indexes.json') add('firestoreIndexes', filePath);
  if (filePath === 'storage.rules') add('storageRules', filePath);
  if (filePath === 'firebase.json' || filePath === '.firebaserc') add('firebaseConfig', filePath);

  if (
    filePath.startsWith('src/') ||
    filePath.startsWith('public/') ||
    filePath === 'index.html' ||
    filePath === 'vite.config.js' ||
    filePath === 'vite.config.mjs'
  ) {
    add('frontend', filePath);
  }

  if (
    filePath.startsWith('ios/') ||
    filePath.startsWith('android/') ||
    filePath === 'capacitor.config.json' ||
    filePath.startsWith('src/lib/native/') ||
    filePath.includes('capacitor') ||
    filePath.includes('revenueCatNativeBilling')
  ) {
    add('native', filePath);
  }

  if (
    filePath.startsWith('docs/') ||
    filePath === 'README.md' ||
    filePath === 'CHANGELOG.md' ||
    filePath === 'DELETIONS.md'
  ) {
    add('docs', filePath);
  }

  if (filePath.startsWith('scripts/')) add('scripts', filePath);

  if (
    filePath === '.nvmrc' ||
    filePath === 'package.json' ||
    filePath === 'package-lock.json' ||
    filePath === 'functions/package.json' ||
    filePath === 'functions/package-lock.json'
  ) {
    add('dependencies', filePath);
  }

  if (
    filePath === '.env' ||
    filePath.startsWith('.env.') ||
    filePath === 'functions/.env' ||
    filePath.startsWith('functions/.env.')
  ) {
    add('env', filePath);
  }
}

for (const key of Object.keys(categories)) {
  categories[key] = unique(categories[key]);
}

const needs = {
  firebaseFull: Boolean(categories.storageRules.length),
  firebaseBackend: Boolean(categories.functions.length || categories.firebaseConfig.length),
  firestoreOnly: Boolean(
    (categories.firestoreRules.length || categories.firestoreIndexes.length)
    && !categories.functions.length
    && !categories.firebaseConfig.length
    && !categories.storageRules.length
  ),
  frontend: Boolean(categories.frontend.length || categories.dependencies.length),
  nativeSync: Boolean(categories.frontend.length || categories.native.length || categories.dependencies.length),
  docsOnly: Boolean(paths.length) && paths.every((filePath) => categories.docs.includes(filePath) || categories.scripts.includes(filePath)),
  dependencyInstall: Boolean(categories.dependencies.length),
};

function bullet(title, files) {
  if (!files.length) return [];
  return [`${title}:`, ...files.map((filePath) => `  - ${filePath}`)];
}

function printText() {
  console.log('fitmacros release plan');
  console.log('======================');
  if (!paths.length) {
    console.log('No changed files were provided. Pass file paths directly, pipe a path list with --stdin, or use --git in a git checkout.');
    console.log('Examples:');
    console.log('  npm run release:plan -- src/legacy-app/App.jsx functions/index.js');
    console.log('  git diff --name-only HEAD | npm run release:plan -- --stdin');
    console.log('  npm run release:plan -- --git');
    return;
  }

  console.log(`Changed files analyzed: ${paths.length}`);
  console.log('');
  console.log('Deployment decision:');
  console.log(`- Firestore rules/indexes deploy: ${needs.firestoreOnly ? 'YES' : needs.firebaseBackend || needs.firebaseFull ? 'covered by broader Firebase deploy' : 'No'}`);
  console.log(`- Firebase backend deploy: ${needs.firebaseBackend && !needs.firebaseFull ? 'YES' : needs.firebaseFull ? 'covered by full Firebase deploy' : 'No'}`);
  console.log(`- Full Firebase deploy: ${needs.firebaseFull ? 'YES' : 'No'}`);
  console.log(`- Vercel/frontend deploy: ${needs.frontend ? 'YES' : 'No'}`);
  console.log(`- Native Capacitor sync before native testing: ${needs.nativeSync ? 'YES' : 'No'}`);
  console.log(`- Dependency install required before validation: ${needs.dependencyInstall ? 'YES' : 'No'}`);
  console.log('');

  if (needs.firebaseFull) {
    console.log('Firebase command:');
    console.log('  bash scripts/deploy-firebase-full.sh fitmacros-219b1');
  } else if (needs.firebaseBackend) {
    console.log('Firebase command:');
    console.log('  bash scripts/deploy-firebase-backend.sh fitmacros-219b1');
  } else if (needs.firestoreOnly) {
    console.log('Firebase command:');
    console.log('  bash scripts/deploy-firestore.sh fitmacros-219b1');
  } else {
    console.log('Firebase command:');
    console.log('  Not required for the analyzed files.');
  }

  console.log('');
  console.log('Recommended validation:');
  console.log('  npm run release:validate');
  if (needs.firestoreOnly) {
    console.log('  npm run test:rules');
  }
  if (needs.firebaseBackend || needs.firebaseFull) {
    console.log('  bash scripts/verify-firebase-backend.sh fitmacros-219b1');
  }
  if (needs.nativeSync) {
    console.log('  npm run cap:sync');
  }

  const grouped = [
    ...bullet('Functions', categories.functions),
    ...bullet('Firestore rules', categories.firestoreRules),
    ...bullet('Firestore indexes', categories.firestoreIndexes),
    ...bullet('Storage rules', categories.storageRules),
    ...bullet('Firebase config', categories.firebaseConfig),
    ...bullet('Frontend/PWA', categories.frontend),
    ...bullet('Native shell', categories.native),
    ...bullet('Dependencies', categories.dependencies),
    ...bullet('Docs', categories.docs),
    ...bullet('Scripts', categories.scripts),
    ...bullet('Environment files', categories.env),
  ];

  if (grouped.length) {
    console.log('');
    console.log('Classified changes:');
    console.log(grouped.join('\n'));
  }

  if (categories.env.length) {
    console.log('');
    console.log('Environment reminder: env file changes may also require console/provider updates. Never paste secrets into chat or docs.');
  }
}

if (flags.has('--json')) {
  console.log(JSON.stringify({ paths, categories, needs }, null, 2));
} else {
  printText();
}
