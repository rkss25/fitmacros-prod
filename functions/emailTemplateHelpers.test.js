const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildPublicSubmissionHtml,
  buildWelcomeHtml,
  escapeHtml,
  getFitmacrosAppUrl,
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
  assert.doesNotMatch(html, /Reply goes to/);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /FitMacros/);
});

test('buildWelcomeHtml renders compact welcome email with app CTA and no reply encouragement', () => {
  const html = buildWelcomeHtml({ alias: 'Alias', appUrl: 'https://staging.fitmacros.app' });

  assert.match(html, /Welcome to fitmacros/);
  assert.match(html, /Hi Alias/);
  assert.match(html, /Open fitmacros/);
  assert.match(html, /https:\/\/staging\.fitmacros\.app/);
  assert.match(html, /Contact or Feedback inside fitmacros/);
  assert.match(html, /© 2026 fitmacros\. All Rights Reserved\./);
  assert.doesNotMatch(html, /Reply to this email/i);
  assert.doesNotMatch(html, /FitMacros/);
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
