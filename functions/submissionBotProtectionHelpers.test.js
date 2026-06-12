const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.TURNSTILE_SECRET_KEY = 'turnstile-test-secret';
process.env.TURNSTILE_ALLOWED_HOSTNAMES = 'staging.fitmacros.app,fitmacros.app,localhost';

const {
  hostnameFromOrigin,
  isAllowedTurnstileHostname,
  parseAllowedHostnameSuffixes,
  isTurnstileConfigured,
  verifyTurnstileToken,
} = require('./submissionBotProtectionHelpers');

test('isTurnstileConfigured requires a secret key', () => {
  assert.equal(isTurnstileConfigured({ secretKey: 'secret' }), true);
  assert.equal(isTurnstileConfigured({ secretKey: '' }), false);
});

test('hostnameFromOrigin derives hostnames from allowed origins', () => {
  assert.equal(hostnameFromOrigin('https://staging.fitmacros.app/contact'), 'staging.fitmacros.app');
  assert.equal(hostnameFromOrigin('not a url'), '');
});

test('isAllowedTurnstileHostname fails closed when hostname policy is missing', () => {
  assert.equal(isAllowedTurnstileHostname('fitmacros.app', []), false);
  assert.equal(isAllowedTurnstileHostname('fitmacros.app', ['fitmacros.app']), true);
  assert.equal(isAllowedTurnstileHostname('evil.example', ['fitmacros.app']), false);
});

test('isAllowedTurnstileHostname supports explicit development suffixes', () => {
  assert.deepEqual(parseAllowedHostnameSuffixes('*.webcontainer.io,.preview.test'), ['webcontainer.io', 'preview.test']);
  assert.equal(isAllowedTurnstileHostname('fitmacrosbeta-123.local-credentialless.webcontainer.io', [], ['webcontainer.io']), true);
  assert.equal(isAllowedTurnstileHostname('webcontainer.io', [], ['webcontainer.io']), true);
  assert.equal(isAllowedTurnstileHostname('evilwebcontainer.io', [], ['webcontainer.io']), false);
});

test('verifyTurnstileToken accepts successful validation responses with expected action and hostname', async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ success: true, action: 'contact_submit', hostname: 'staging.fitmacros.app' }) });
  const payload = await verifyTurnstileToken({ token: 'token-1', remoteIp: '127.0.0.1', expectedAction: 'contact_submit' });
  assert.equal(payload.success, true);
});

test('verifyTurnstileToken rejects missing action', async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ success: true, hostname: 'staging.fitmacros.app' }) });
  await assert.rejects(() => verifyTurnstileToken({ token: 'token-1', expectedAction: 'feedback_submit' }), /could not be confirmed/);
});

test('verifyTurnstileToken rejects action mismatches', async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ success: true, action: 'other_action', hostname: 'staging.fitmacros.app' }) });
  await assert.rejects(() => verifyTurnstileToken({ token: 'token-1', expectedAction: 'feedback_submit' }), /could not be confirmed/);
});

test('verifyTurnstileToken rejects unexpected hostnames', async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ success: true, action: 'contact_submit', hostname: 'evil.example' }) });
  await assert.rejects(() => verifyTurnstileToken({ token: 'token-1', expectedAction: 'contact_submit' }), /host could not be confirmed/);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.TURNSTILE_SECRET_KEY;
  delete process.env.TURNSTILE_ALLOWED_HOSTNAMES;
});
