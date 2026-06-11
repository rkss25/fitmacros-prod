const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.RESEND_API_KEY = 'resend-test-key';
process.env.RESEND_FROM_EMAIL = 'hello@example.com';
process.env.RESEND_TO_EMAIL = 'support@example.com';

const { buildWelcomeEmailText, deliverWelcomeEmail, getProfileAlias } = require('./welcomeEmailHelpers');

test('buildWelcomeEmailText uses lowercase fitmacros branding and optional alias', () => {
  const text = buildWelcomeEmailText({ alias: 'Macro Mate' });

  assert.match(text, /Hi Macro Mate,/);
  assert.match(text, /Welcome to fitmacros/);
  assert.match(text, /Contact or Feedback inside fitmacros/);
  assert.doesNotMatch(text, /FitMacros/);
});

test('getProfileAlias reads only the fitmacros profile alias', () => {
  assert.equal(getProfileAlias({ displayName: 'Google Name', profile: { preferredName: 'Alias' } }), 'Alias');
  assert.equal(getProfileAlias({ displayName: 'Google Name', profile: {} }), '');
});

test('deliverWelcomeEmail sends html to the onboarded user and bccs support', async () => {
  let capturedBody = null;
  global.fetch = async (_url, options = {}) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, text: async () => '' };
  };

  await deliverWelcomeEmail({ email: 'user@example.com', alias: 'Alias' });

  assert.deepEqual(capturedBody.to, ['user@example.com']);
  assert.deepEqual(capturedBody.bcc, ['support@example.com']);
  assert.equal(capturedBody.subject, 'Welcome to fitmacros');
  assert.match(capturedBody.html, /Welcome to fitmacros/);
  assert.match(capturedBody.html, /Contact or Feedback inside fitmacros/);
  assert.doesNotMatch(capturedBody.html, /Reply to this email/i);
  assert.equal(capturedBody.reply_to, undefined);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_TO_EMAIL;
});
