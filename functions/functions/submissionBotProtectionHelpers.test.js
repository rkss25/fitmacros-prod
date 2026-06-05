const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.TURNSTILE_SECRET_KEY = 'turnstile-test-secret';

const {
  isTurnstileConfigured,
  verifyTurnstileToken,
} = require('./submissionBotProtectionHelpers');

test('isTurnstileConfigured requires a secret key', () => {
  assert.equal(isTurnstileConfigured({ secretKey: 'secret' }), true);
  assert.equal(isTurnstileConfigured({ secretKey: '' }), false);
});

test('verifyTurnstileToken accepts successful validation responses', async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ success: true, action: 'contact_submit' }) });
  const payload = await verifyTurnstileToken({ token: 'token-1', remoteIp: '127.0.0.1', expectedAction: 'contact_submit' });
  assert.equal(payload.success, true);
});

test('verifyTurnstileToken rejects action mismatches', async () => {
  global.fetch = async () => ({ ok: true, json: async () => ({ success: true, action: 'other_action' }) });
  await assert.rejects(() => verifyTurnstileToken({ token: 'token-1', expectedAction: 'feedback_submit' }), /could not be confirmed/);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.TURNSTILE_SECRET_KEY;
});
