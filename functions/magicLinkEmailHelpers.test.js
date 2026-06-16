const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.RESEND_API_KEY = 'resend-test-key';
process.env.RESEND_FROM_EMAIL = 'hello@example.com';
process.env.RESEND_TO_EMAIL = 'support@example.com';

const {
  validateMagicLinkEmailPayload,
  buildMagicLinkActionCodeSettings,
  deliverMagicLinkSignInEmail,
} = require('./magicLinkEmailHelpers');

test('validateMagicLinkEmailPayload normalizes email and requires secure continue URL', () => {
  const valid = validateMagicLinkEmailPayload({
    email: ' USER@Example.COM ',
    continueUrl: 'https://staging.fitmacros.app/login',
  });

  assert.deepEqual(valid, {
    value: {
      email: 'user@example.com',
      continueUrl: 'https://staging.fitmacros.app/login',
    },
  });

  assert.equal(
    validateMagicLinkEmailPayload({ email: 'nope', continueUrl: 'https://staging.fitmacros.app/login' }).error,
    'Enter a valid email address to continue.'
  );
  assert.equal(
    validateMagicLinkEmailPayload({ email: 'user@example.com', continueUrl: 'http://staging.fitmacros.app/login' }).error,
    'A secure return URL is required.'
  );
});

test('buildMagicLinkActionCodeSettings builds web email-link action settings without dynamic links', () => {
  assert.deepEqual(buildMagicLinkActionCodeSettings({ continueUrl: 'https://staging.fitmacros.app/login' }), {
    url: 'https://staging.fitmacros.app/login',
    handleCodeInApp: true,
  });
});

test('deliverMagicLinkSignInEmail sends the shared fitmacros template through Resend', async () => {
  let capturedBody = null;
  global.fetch = async (_url, options = {}) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, text: async () => JSON.stringify({ id: 'email_magic_123' }) };
  };

  const result = await deliverMagicLinkSignInEmail({
    email: 'USER@example.com',
    signInLink: 'https://fitmacros-219b1.firebaseapp.com/__/auth/action?mode=signIn&oobCode=test',
    requestedAt: new Date('2026-06-16T18:20:00.000Z'),
  });

  assert.equal(result.id, 'email_magic_123');
  assert.deepEqual(capturedBody.to, ['user@example.com']);
  assert.equal(capturedBody.from, 'fitmacros <hello@example.com>');
  assert.equal(capturedBody.subject, 'Sign in to fitmacros — 2026 Jun 16 18:20 UTC');
  assert.match(capturedBody.text, /Sign in to fitmacros/);
  assert.match(capturedBody.text, /USER@example\.com/i);
  assert.match(capturedBody.html, /Sign in to fitmacros/);
  assert.match(capturedBody.html, /fitmacros-mark-email\.png/);
  assert.match(capturedBody.html, /Copy and paste this link into your browser/);
  assert.deepEqual(capturedBody.tags, [
    { name: 'type', value: 'auth' },
    { name: 'flow', value: 'magic_link' },
  ]);
  assert.equal(capturedBody.reply_to, undefined);
  assert.equal(capturedBody.bcc, undefined);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_TO_EMAIL;
});
