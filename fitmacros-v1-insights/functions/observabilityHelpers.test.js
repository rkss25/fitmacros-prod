const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildObservabilityConfig,
  isObservabilityOriginAllowed,
  resolveObservabilityLogLevel,
  sanitizeObservabilityRecord,
} = require('./observabilityHelpers');

test('buildObservabilityConfig normalizes and de-duplicates origins', () => {
  const config = buildObservabilityConfig({
    OBSERVABILITY_ALLOWED_ORIGINS:
      'https://fitmacros.app, https://fitmacros.app, http://localhost:5173',
  });

  assert.deepEqual(config.allowedOrigins, [
    'https://fitmacros.app',
    'http://localhost:5173',
  ]);
});

test('isObservabilityOriginAllowed rejects disallowed origins when allowlist exists', () => {
  assert.equal(
    isObservabilityOriginAllowed('https://evil.example', {
      OBSERVABILITY_ALLOWED_ORIGINS: 'https://fitmacros.app',
    }),
    false
  );
});

test('sanitizeObservabilityRecord redacts sensitive fields and keeps useful context', () => {
  const record = sanitizeObservabilityRecord({
    type: 'error',
    payload: {
      message: 'Checkout failed',
      authorization: 'Bearer secret-token',
      nested: {
        stripe_secret_key: 'sk_test_123',
      },
    },
    context: {
      area: 'billing',
      action: 'checkout',
    },
    recordedAt: '2026-03-21T00:00:00.000Z',
  });

  assert.equal(record.payload.authorization, '[redacted]');
  assert.equal(record.payload.nested.stripe_secret_key, '[redacted]');
  assert.equal(record.context.area, 'billing');
  assert.equal(record.type, 'error');
});

test('resolveObservabilityLogLevel maps error and warn records to logger levels', () => {
  assert.equal(resolveObservabilityLogLevel({ type: 'error', payload: {} }), 'error');
  assert.equal(resolveObservabilityLogLevel({ type: 'log', payload: { level: 'warn' } }), 'warn');
  assert.equal(resolveObservabilityLogLevel({ type: 'analytics', payload: {} }), 'info');
});
