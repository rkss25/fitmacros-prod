const test = require('node:test');
const assert = require('node:assert/strict');

const originalFetch = global.fetch;
process.env.RESEND_API_KEY = 'resend-test-key';
process.env.RESEND_FROM_EMAIL = 'hello@fitmacros.app';
process.env.RESEND_TO_EMAIL = 'support@fitmacros.app';
process.env.FITMACROS_APP_URL = 'https://staging.fitmacros.app';

const { deliverFeedbackSubmission, validateFeedbackPayload } = require('./feedbackSubmissionHelpers');

test('validateFeedbackPayload accepts the simplified feedback form fields', () => {
  const result = validateFeedbackPayload({
    name: 'Alias',
    email: 'user@example.com',
    feedbackType: 'UX Feedback',
    message: 'The mobile form needs less copy.',
  });

  assert.equal(result.error, undefined);
  assert.equal(result.value.name, 'Alias');
});



test('validateFeedbackPayload rejects obvious junk messages', () => {
  const result = validateFeedbackPayload({
    name: 'Alias',
    email: 'user@example.com',
    feedbackType: 'UX Feedback',
    message: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  });

  assert.equal(result.error, 'Please enter a clear message so we can understand your request.');
});

test('deliverFeedbackSubmission sends support email then user confirmation with support bcc', async () => {
  const captured = [];
  global.fetch = async (_url, options = {}) => {
    captured.push(JSON.parse(options.body));
    return { ok: true, text: async () => JSON.stringify({ id: `email_${captured.length}` }) };
  };

  const result = await deliverFeedbackSubmission({
    name: 'Alias',
    email: 'user@example.com',
    feedbackType: 'UX Feedback',
    message: 'The mobile form needs less copy.',
    route: '/feedback',
    userAgent: 'test agent',
    attachments: [{ filename: 'feedback-screenshot.png', size: 456, content: 'abc' }],
  }, { uid: 'uid-1', email: 'user@example.com' });

  assert.equal(result.supportEmailId, 'email_1');
  assert.equal(result.confirmationEmailId, 'email_2');
  assert.deepEqual(captured[0].to, ['support@fitmacros.app']);
  assert.equal(captured[0].reply_to, 'user@example.com');
  assert.deepEqual(captured[1].to, ['user@example.com']);
  assert.deepEqual(captured[1].bcc, ['support@fitmacros.app']);
  assert.equal(captured[1].attachments, undefined);
  assert.match(captured[1].html, /Thanks for your feedback/);
  assert.match(captured[1].html, /fitmacros-mark-email\.png/);
  assert.match(captured[1].html, /The mobile form needs less copy\./);
  assert.match(captured[1].html, /feedback-screenshot\.png/);
  assert.match(captured[1].text, /Message:/);
  assert.match(captured[1].text, /feedback-screenshot\.png/);
});

test.after(() => {
  global.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_TO_EMAIL;
  delete process.env.FITMACROS_APP_URL;
});
