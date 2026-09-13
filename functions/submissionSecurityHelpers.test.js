const test = require('node:test');
const assert = require('node:assert/strict');

const { parseAllowedOriginPatterns, isAllowedOrigin, enforceSubmissionGuards } = require('./submissionSecurityHelpers');

test('parseAllowedOriginPatterns keeps wildcard entries only', () => {
  assert.deepEqual(parseAllowedOriginPatterns('https://*.local-credentialless.webcontainer.io,https://fitmacros.app'), ['https://*.local-credentialless.webcontainer.io']);
});

test('isAllowedOrigin matches exact origins and wildcard patterns', () => {
  const patterns = ['https://*.local-credentialless.webcontainer.io'];
  assert.equal(isAllowedOrigin('https://fitmacros.app', ['https://fitmacros.app'], patterns), true);
  assert.equal(isAllowedOrigin('https://fitmacrosv1.local-credentialless.webcontainer.io', [], patterns), true);
  assert.equal(isAllowedOrigin('https://example.com', [], patterns), false);
});

test('enforceSubmissionGuards fails closed when origin policy is missing', () => {
  let statusCode = 0;
  let payload = null;
  const req = { method: 'POST', headers: { origin: 'https://fitmacros.app' } };
  const res = {
    status(code) { statusCode = code; return this; },
    json(value) { payload = value; return this; },
    send() { return this; },
  };

  const allowed = enforceSubmissionGuards({ req, res, body: { message: 'hello world' }, allowedOrigins: [], allowedOriginPatterns: [] });
  assert.equal(allowed, false);
  assert.equal(statusCode, 503);
  assert.equal(payload.error, 'Public submission origin policy is not configured yet.');
});

test('native Capacitor and Android HTTPS localhost origins can be explicitly allowed', () => {
  const allowed = ['https://fitmacros.app', 'capacitor://localhost', 'https://localhost', 'http://localhost'];

  assert.equal(isAllowedOrigin('capacitor://localhost', allowed), true);
  assert.equal(isAllowedOrigin('capacitor://localhost/', allowed), true);
  assert.equal(isAllowedOrigin('https://localhost', allowed), true);
  assert.equal(isAllowedOrigin('https://localhost/', allowed), true);
  assert.equal(isAllowedOrigin('http://localhost', allowed), true);
  assert.equal(isAllowedOrigin('app://localhost', allowed), false);
});



test('enforceSubmissionGuards allows an originless native request only when explicitly enabled', () => {
  let statusCode = null;
  const req = { method: 'POST', headers: {}, body: { email: 'user@example.com' } };
  const res = {
    status(code) { statusCode = code; return this; },
    json() { return this; },
    send() { return this; },
  };

  const allowed = enforceSubmissionGuards({
    req,
    res,
    body: req.body,
    allowedOrigins: ['https://fitmacros.app'],
    allowedOriginPatterns: [],
    allowMissingOrigin: true,
  });

  assert.equal(allowed, true);
  assert.equal(statusCode, null);
});
