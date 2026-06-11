const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.RESEND_API_KEY = 'resend-test-key';
process.env.RESEND_FROM_EMAIL = 'noreply@example.com';
process.env.RESEND_TO_EMAIL = 'support@example.com';

const { sendStructuredEmail } = require('./resendHelpers');

test('sendStructuredEmail includes attachments in the Resend payload', async () => {
  let capturedBody = null;
  global.fetch = async (_url, options = {}) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, text: async () => '' };
  };

  await sendStructuredEmail({
    subject: 'Attachment test',
    replyTo: 'user@example.com',
    text: 'Hello world',
    attachments: [{ filename: 'hello.txt', content: 'SGVsbG8=' }],
  });

  assert.equal(capturedBody.reply_to, 'user@example.com');
  assert.deepEqual(capturedBody.attachments, [{ filename: 'hello.txt', content: 'SGVsbG8=' }]);
});


test('sendStructuredEmail can target a specific user recipient for welcome emails', async () => {
  let capturedBody = null;
  global.fetch = async (_url, options = {}) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, text: async () => '' };
  };

  await sendStructuredEmail({
    to: 'user@example.com',
    subject: 'Welcome to fitmacros',
    text: 'Welcome aboard.',
  });

  assert.deepEqual(capturedBody.to, ['user@example.com']);
  assert.equal(capturedBody.from, 'fitmacros <noreply@example.com>');
  assert.equal(capturedBody.reply_to, undefined);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_TO_EMAIL;
});
