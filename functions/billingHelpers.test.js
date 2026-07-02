const assert = require('node:assert/strict');
const test = require('node:test');

const {
  normalizeOrigin,
  isAllowedOrigin,
  validateReturnOrigin,
} = require('./billingHelpers');

test('normalizes allowed billing origins safely', () => {
  assert.equal(normalizeOrigin('https://fitmacros.app/premium?x=1'), 'https://fitmacros.app');
  assert.equal(normalizeOrigin('http://localhost:5173/premium'), 'http://localhost:5173');
  assert.equal(normalizeOrigin('javascript:alert(1)'), '');
  assert.equal(normalizeOrigin('not a url'), '');
});

test('allows only configured billing origins and fails closed without a list', () => {
  const allowed = ['https://fitmacros.app', 'https://www.fitmacros.app'];

  assert.equal(isAllowedOrigin('https://fitmacros.app/premium', allowed), true);
  assert.equal(isAllowedOrigin('https://example.com/premium', allowed), false);
  assert.equal(isAllowedOrigin('https://example.com/premium', []), false);
});

test('validates return origin against request origin and allowlist', () => {
  const allowed = ['https://fitmacros.app'];

  assert.equal(
    validateReturnOrigin(
      'https://fitmacros.app/premium',
      'https://fitmacros.app',
      allowed
    ),
    'https://fitmacros.app'
  );
  assert.equal(
    validateReturnOrigin(
      'https://www.fitmacros.app/premium',
      'https://fitmacros.app',
      allowed
    ),
    ''
  );
});


test('billing origins intentionally reject Capacitor native schemes', () => {
  const allowed = ['https://fitmacros.app', 'https://www.fitmacros.app'];

  assert.equal(normalizeOrigin('capacitor://localhost'), '');
  assert.equal(isAllowedOrigin('capacitor://localhost', allowed), false);
});
