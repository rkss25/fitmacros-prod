#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const pkg = JSON.parse(read('package.json'));
const scripts = pkg.scripts || {};
const assert = (condition, message) => { if (!condition) failures.push(message); };

assert(scripts['release:plan'] === 'node ./scripts/plan-release.mjs', 'release:plan must be available.');
assert(scripts['release:workflow:validate'] === 'node ./scripts/validate-release-workflows.mjs', 'release workflow validation must be available.');
assert(scripts['release:validate'], 'release:validate must be available.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must target Expo static export.');
assert(scripts['web:preview'] === 'node ./scripts/serve-static-web.mjs', 'web:preview must serve Expo dist.');
for (const token of ['vercelDeploy', 'nativeBuild', 'nativeValidation', 'easUpdateCandidate', 'noDeploy', 'firestoreOnly', '--stdin', '--git', '--json']) {
  assert(read('scripts/plan-release.mjs').includes(token), `Release planner must classify ${token}.`);
}
for (const text of ['npm run release:plan', 'npm run validate', 'npm run web:build', 'npm run web:preview', 'EAS Update candidate']) {
  assert(read('docs/release/release-workflow.md').includes(text), `Release workflow must describe ${text}.`);
}
assert(read('docs/dev-rule/development-session-rules.md').includes('Modernization Preview'), 'Development rules must identify the active product priority.');
assert(read('README.md').includes('npm run web:build'), 'README must expose the web build command.');

if (failures.length) {
  console.error('Release workflow validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log('Release workflow validation passed.');
