const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, 'index.js'), 'utf8');

for (const exportName of [
  'checkUsageQuota',
  'reserveUsageQuota',
  'getAccountDeletionStatus',
  'requestAccountDeletion',
  'restoreAccountDeletion',
]) {
  test(`${exportName} accepts only the established native no-Origin request shape`, () => {
    const marker = `exports.${exportName} = onRequest`;
    const start = source.indexOf(marker);
    assert.notEqual(start, -1, `${exportName} export must exist`);

    const endpointSource = source.slice(start, start + 1800);
    assert.match(endpointSource, /allowMissingOrigin:\s*isNativeAppRequest\(req\)/);
    assert.match(endpointSource, /authenticateHttpRequest\(req\)|verifyBearerToken\(req\)/);
  });
}
