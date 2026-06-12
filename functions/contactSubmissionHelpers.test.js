const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.RESEND_API_KEY = 'resend-test-key';
process.env.RESEND_FROM_EMAIL = 'hello@fitmacros.app';
process.env.RESEND_TO_EMAIL = 'support@fitmacros.app';
process.env.FITMACROS_APP_URL = 'https://staging.fitmacros.app';

const { deliverContactSubmission, validateContactPayload } = require('./contactSubmissionHelpers');

test('validateContactPayload accepts the simplified contact form fields', () => {
  const result = validateContactPayload({
    name: 'Alias',
    email: 'user@example.com',
    topic: 'Billing / Account',
    message: 'I need help with billing.',
  });

  assert.equal(result.error, undefined);
  assert.equal(result.value.name, 'Alias');
});



test('validateContactPayload rejects obvious junk messages', () => {
  const result = validateContactPayload({
    name: 'Alias',
    email: 'user@example.com',
    topic: 'General Inquiry',
    message: 'shahahhsbdbdbbdbddbbdbddbdbbd',
  });

  assert.equal(result.error, 'Please enter a clear message so we can understand your request.');
});

test('deliverContactSubmission sends support email then user confirmation with support bcc', async () => {
  const captured = [];
  global.fetch = async (_url, options = {}) => {
    captured.push(JSON.parse(options.body));
    return { ok: true, text: async () => JSON.stringify({ id: `email_${captured.length}` }) };
  };

  const result = await deliverContactSubmission({
    name: 'Alias',
    email: 'user@example.com',
    topic: 'Billing / Account',
    message: 'I need help with billing.',
    accountContext: '',
    attachments: [{ filename: 'billing-screenshot.png', size: 123, content: 'abc' }],
  }, { route: '/contact', userAgent: 'test agent' });

  assert.equal(result.supportEmailId, 'email_1');
  assert.equal(result.confirmationEmailId, 'email_2');
  assert.deepEqual(captured[0].to, ['support@fitmacros.app']);
  assert.equal(captured[0].reply_to, 'user@example.com');
  assert.deepEqual(captured[1].to, ['user@example.com']);
  assert.deepEqual(captured[1].bcc, ['support@fitmacros.app']);
  assert.equal(captured[1].attachments, undefined);
  assert.match(captured[1].html, /We received your inquiry/);
  assert.match(captured[1].html, /fitmacros-mark-email\.png/);
  assert.match(captured[1].html, /I need help with billing\./);
  assert.match(captured[1].html, /billing-screenshot\.png/);
  assert.match(captured[1].text, /Message:/);
  assert.match(captured[1].text, /billing-screenshot\.png/);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_TO_EMAIL;
  delete process.env.FITMACROS_APP_URL;
});
