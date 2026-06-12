const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildPublicSubmissionHtml,
  buildPublicSubmissionConfirmationHtml,
  buildWelcomeHtml,
  escapeHtml,
  getFitmacrosAppUrl,
  getFitmacrosLogoUrl,
} = require('./emailTemplateHelpers');

test('escapeHtml prevents markup injection in email templates', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test('buildPublicSubmissionHtml renders restrained branded support email html', () => {
  const html = buildPublicSubmissionHtml({
    type: 'Contact',
    title: 'Contact submission',
    topic: 'Billing / Account',
    name: 'Alias',
    email: 'user@example.com',
    message: 'Please help',
    attachments: [{ filename: 'proof.pdf', size: 1200 }],
    userAgent: 'Chrome / Desktop',
  });

  assert.match(html, /Contact submission/);
  assert.match(html, /Billing \/ Account/);
  assert.match(html, /proof\.pdf/);
  assert.match(html, /Files are attached to this email/);
  assert.match(html, /© 2026 fitmacros\. All Rights Reserved\./);
  assert.match(html, /#1d1d1f/);
  assert.match(html, /#00e676/);
  assert.match(html, /<img src="https:\/\/fitmacros\.app\/brand\/fitmacros-mark-email\.png"/);
  assert.doesNotMatch(html, /background-image/i);
  assert.doesNotMatch(html, /font-weight:8/);
  assert.doesNotMatch(html, /font-weight:9/);
  assert.doesNotMatch(html, /#14b8a6/);
  assert.doesNotMatch(html, /#0f172a/);
  assert.doesNotMatch(html, /Reply goes to/);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /FitMacros/);
});

test('buildWelcomeHtml renders compact welcome email with app CTA and no reply encouragement', () => {
  const html = buildWelcomeHtml({ alias: 'Alias', appUrl: 'https://staging.fitmacros.app' });

  assert.match(html, /Welcome to fitmacros/);
  assert.match(html, /Hi Alias/);
  assert.match(html, /Open fitmacros/);
  assert.match(html, /href="https:\/\/staging\.fitmacros\.app"/);
  assert.match(html, /Contact or Feedback inside fitmacros/);
  assert.match(html, /© 2026 fitmacros\. All Rights Reserved\./);
  assert.match(html, /#1d1d1f/);
  assert.match(html, /#00e676/);
  assert.doesNotMatch(html, />https:\/\/staging\.fitmacros\.app</);
  assert.doesNotMatch(html, /font-weight:8/);
  assert.doesNotMatch(html, /font-weight:9/);
  assert.doesNotMatch(html, /Reply to this email/i);
  assert.doesNotMatch(html, /FitMacros/);
});

test('email html stays lightweight enough for simple transactional messages', () => {
  const html = buildWelcomeHtml({ alias: 'Alias', appUrl: 'https://staging.fitmacros.app' });
  assert.ok(Buffer.byteLength(html, 'utf8') < 20000);
});

test('getFitmacrosLogoUrl points email clients to the public transparent PNG mark', () => {
  assert.equal(getFitmacrosLogoUrl('https://staging.fitmacros.app/'), 'https://staging.fitmacros.app/brand/fitmacros-mark-email.png');
});

test('buildPublicSubmissionConfirmationHtml uses shared shell without attachments or reply language', () => {
  const html = buildPublicSubmissionConfirmationHtml({ type: 'Contact', topic: 'Billing / Account', alias: 'Alias', message: 'Please review my billing issue.', attachments: [{ filename: 'receipt.png' }] });

  assert.match(html, /We received your inquiry/);
  assert.match(html, /Hi Alias/);
  assert.match(html, /Billing \/ Account/);
  assert.match(html, /Contact inside fitmacros/);
  assert.match(html, /fitmacros-mark-email\.png/);
  assert.doesNotMatch(html, /Files are attached/);
  assert.doesNotMatch(html, /Reply to this email/i);
});

test('getFitmacrosAppUrl prefers explicit app url then public submission origins', () => {
  const previous = {
    FITMACROS_APP_URL: process.env.FITMACROS_APP_URL,
    PUBLIC_SUBMISSION_ALLOWED_ORIGINS: process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS,
  };

  process.env.FITMACROS_APP_URL = 'https://example.fitmacros.app/';
  process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS = 'https://staging.fitmacros.app,https://fitmacros.app';
  assert.equal(getFitmacrosAppUrl(), 'https://example.fitmacros.app');

  delete process.env.FITMACROS_APP_URL;
  assert.equal(getFitmacrosAppUrl(), 'https://staging.fitmacros.app');

  if (previous.FITMACROS_APP_URL === undefined) delete process.env.FITMACROS_APP_URL;
  else process.env.FITMACROS_APP_URL = previous.FITMACROS_APP_URL;
  if (previous.PUBLIC_SUBMISSION_ALLOWED_ORIGINS === undefined) delete process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS;
  else process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS = previous.PUBLIC_SUBMISSION_ALLOWED_ORIGINS;
});
