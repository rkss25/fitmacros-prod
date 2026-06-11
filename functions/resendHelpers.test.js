const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.RESEND_API_KEY = 'resend-test-key';
process.env.RESEND_FROM_EMAIL = 'noreply@example.com';
process.env.RESEND_TO_EMAIL = 'support@example.com';

const { normalizeTags, sendStructuredEmail } = require('./resendHelpers');

test('normalizeTags converts object tags to Resend tag entries', () => {
  assert.deepEqual(normalizeTags({ channel: 'contact', type: 'internal' }), [
    { name: 'channel', value: 'contact' },
    { name: 'type', value: 'internal' },
  ]);
});

test('sendStructuredEmail includes html, tags, and attachments in the Resend payload', async () => {
  let capturedBody = null;
  global.fetch = async (_url, options = {}) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, text: async () => JSON.stringify({ id: 'email_123' }) };
  };

  const result = await sendStructuredEmail({
    subject: 'Attachment test',
    replyTo: 'user@example.com',
    text: 'Hello world',
    html: '<p>Hello world</p>',
    attachments: [{ filename: 'hello.txt', content: 'SGVsbG8=' }],
    tags: { channel: 'contact', type: 'internal' },
  });

  assert.equal(result.id, 'email_123');
  assert.equal(capturedBody.reply_to, 'user@example.com');
  assert.equal(capturedBody.html, '<p>Hello world</p>');
  assert.deepEqual(capturedBody.attachments, [{ filename: 'hello.txt', content: 'SGVsbG8=' }]);
  assert.deepEqual(capturedBody.tags, [
    { name: 'channel', value: 'contact' },
    { name: 'type', value: 'internal' },
  ]);
});


test('sendStructuredEmail can target a specific user recipient and bcc support', async () => {
  let capturedBody = null;
  global.fetch = async (_url, options = {}) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, text: async () => JSON.stringify({ id: 'email_456' }) };
  };

  const result = await sendStructuredEmail({
    to: 'user@example.com',
    bcc: 'support@example.com',
    subject: 'Welcome to fitmacros',
    text: 'Welcome aboard.',
    html: '<p>Welcome aboard.</p>',
  });

  assert.equal(result.id, 'email_456');
  assert.deepEqual(capturedBody.to, ['user@example.com']);
  assert.deepEqual(capturedBody.bcc, ['support@example.com']);
  assert.equal(capturedBody.from, 'fitmacros <noreply@example.com>');
  assert.equal(capturedBody.reply_to, undefined);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_TO_EMAIL;
});
