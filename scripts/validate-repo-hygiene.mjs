import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));

const requiredFiles = [
  'docs/architecture/repository-structure.md',
  'docs/release/prelaunch-checklist.md',
  'docs/archive/2026-pre-release/CHANGELOG-through-2026-07-08.md',
  'DELETIONS.md',
];
for (const file of requiredFiles) {
  if (!exists(file)) failures.push(`Missing repository hygiene file: ${file}`);
}

const personalPathPattern = /\/Users\/rkss25\//;
const scanTextFiles = (directory) => {
  const absoluteDirectory = path.join(root, directory);
  if (!fs.existsSync(absoluteDirectory)) return [];
  return fs.readdirSync(absoluteDirectory, { withFileTypes: true }).flatMap((entry) => {
    const relativePath = path.join(directory, entry.name);
    if (relativePath.startsWith(`docs${path.sep}archive${path.sep}`)) return [];
    if (entry.isDirectory()) return scanTextFiles(relativePath);
    return /\.(?:md|mjs|js|sh)$/.test(entry.name) ? [relativePath] : [];
  });
};
for (const file of [...scanTextFiles('scripts'), ...scanTextFiles('docs')]) {
  if (personalPathPattern.test(read(file))) failures.push(`Personal absolute path remains in ${file}`);
}

if (exists('CHANGELOG.md')) {
  const lineCount = read('CHANGELOG.md').split(/\r?\n/).length;
  if (lineCount > 250) failures.push(`Active CHANGELOG.md is still too large (${lineCount} lines; expected <= 250 after archival)`);
}

const generatedArtifactPaths = [
  'dist',
  'node_modules',
  'functions/node_modules',
  '.DS_Store',
  '.expo',
  '.metro-cache',
  'coverage',
  'android/app/build',
  'ios/App/Pods',
];

const requiredIgnoreEntries = [
  'node_modules/',
  'dist/',
  'coverage/',
  '.expo/',
  '.metro-cache/',
  '.DS_Store',
  'android/app/build',
];
const gitignoreLines = exists('.gitignore')
  ? new Set(read('.gitignore').split(/\r?\n/).map((line) => line.trim()).filter(Boolean))
  : new Set();
for (const entry of requiredIgnoreEntries) {
  if (!gitignoreLines.has(entry)) failures.push(`Missing generated-artifact ignore rule: ${entry}`);
}

if (exists('.git')) {
  for (const artifact of generatedArtifactPaths) {
    const result = spawnSync('git', ['ls-files', '--', artifact], {
      cwd: root,
      encoding: 'utf8',
    });
    if (result.status === 0 && String(result.stdout || '').trim()) {
      failures.push(`Generated/local artifact is tracked by Git: ${artifact}`);
    }
  }
} else {
  for (const artifact of generatedArtifactPaths) {
    if (exists(artifact)) {
      failures.push(`Generated/local artifact should not be present in a clean handoff: ${artifact}`);
    }
  }
}

if (failures.length) {
  console.error('Repository hygiene validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Repository hygiene validation passed.');
