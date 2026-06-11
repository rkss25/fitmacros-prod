const test = require('node:test');
const assert = require('node:assert/strict');

const { buildPublicSubmissionHtml, buildWelcomeHtml, escapeHtml } = require('./emailTemplateHelpers');

test('escapeHtml prevents markup injection in email templates', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test('buildPublicSubmissionHtml renders structured support email html', () => {
  const html = buildPublicSubmissionHtml({
    type: 'Contact',
    title: 'Contact submission',
    topic: 'Billing / Account',
    name: 'Alias',
    email: 'user@example.com',
    message: 'Please help',
    attachments: [{ filename: 'proof.pdf', size: 1200 }],
  });

  assert.match(html, /Contact submission/);
  assert.match(html, /Billing \/ Account/);
  assert.match(html, /proof\.pdf/);
  assert.doesNotMatch(html, /<script>/);
});

test('buildWelcomeHtml renders branded welcome email html', () => {
  const html = buildWelcomeHtml({ alias: 'Alias' });

  assert.match(html, /Welcome to fitmacros/);
  assert.match(html, /Hi Alias/);
  assert.doesNotMatch(html, /FitMacros/);
});
