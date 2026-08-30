const test = require('node:test');
const assert = require('node:assert/strict');

const {
  buildAccountDeletionOpsContext,
  buildObservabilityConfig,
  buildPublicSubmissionOpsContext,
  isObservabilityOriginAllowed,
  resolveObservabilityLogLevel,
  sanitizeObservabilityRecord,
} = require('./observabilityHelpers');

test('buildObservabilityConfig normalizes and de-duplicates native-capable origins', () => {
  const config = buildObservabilityConfig({
    OBSERVABILITY_ALLOWED_ORIGINS:
      'https://fitmacros.app, https://fitmacros.app, http://localhost:5173, capacitor://localhost, https://localhost',
    OBSERVABILITY_ALLOWED_ORIGIN_PATTERNS: 'https://*.local-credentialless.webcontainer.io',
  });

  assert.deepEqual(config.allowedOrigins, [
    'https://fitmacros.app',
    'http://localhost:5173',
    'capacitor://localhost',
    'https://localhost',
  ]);
  assert.deepEqual(config.allowedOriginPatterns, [
    'https://*.local-credentialless.webcontainer.io',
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
        provider_secret_key: 'secret_123',
      },
    },
    context: {
      area: 'billing',
      action: 'checkout',
    },
    recordedAt: '2026-03-21T00:00:00.000Z',
  });

  assert.equal(record.payload.authorization, '[redacted]');
  assert.equal(record.payload.nested.provider_secret_key, '[redacted]');
  assert.equal(record.context.area, 'billing');
  assert.equal(record.type, 'error');
});

test('resolveObservabilityLogLevel maps error and warn records to logger levels', () => {
  assert.equal(resolveObservabilityLogLevel({ type: 'error', payload: {} }), 'error');
  assert.equal(resolveObservabilityLogLevel({ type: 'log', payload: { level: 'warn' } }), 'warn');
  assert.equal(resolveObservabilityLogLevel({ type: 'analytics', payload: {} }), 'info');
});

test('buildPublicSubmissionOpsContext keeps safe support metadata only', () => {
  const context = buildPublicSubmissionOpsContext({
    req: {
      headers: {
        origin: 'https://fitmacros.app',
        'user-agent': 'Browser/1.0',
      },
    },
    submissionType: 'feedback',
    payload: {
      feedbackType: 'Bug report',
      route: '/feedback',
      accountContext: 'user@example.com',
      attachments: [{ filename: 'screenshot.png', content: 'abc' }],
      message: 'should not be included',
      turnstileToken: 'secret-token',
    },
    authToken: { uid: 'uid-1' },
    stage: 'delivery',
    outcome: 'failed',
    reason: 'provider_unavailable',
  });

  assert.equal(context.submissionType, 'feedback');
  assert.equal(context.feedbackType, 'Bug report');
  assert.equal(context.attachmentCount, 1);
  assert.equal(context.hasAccountContext, true);
  assert.equal(context.uid, 'uid-1');
  assert.equal(context.message, undefined);
  assert.equal(context.turnstileToken, undefined);
});

test('buildAccountDeletionOpsContext keeps safe lifecycle metadata only', () => {
  const context = buildAccountDeletionOpsContext({
    req: {
      headers: {
        origin: 'https://fitmacros.app',
        'user-agent': 'Browser/1.0',
      },
    },
    authToken: { uid: 'uid-2' },
    stage: 'request',
    outcome: 'blocked',
    mode: 'immediate',
    status: 'active_subscription',
    reason: 'cancel_subscription_first',
  });

  assert.equal(context.uid, 'uid-2');
  assert.equal(context.mode, 'immediate');
  assert.equal(context.status, 'active_subscription');
  assert.equal(context.reason, 'cancel_subscription_first');
  assert.equal(context.origin, 'https://fitmacros.app');
});


test('isObservabilityOriginAllowed supports native origins through public submission fallback', () => {
  assert.equal(
    isObservabilityOriginAllowed('capacitor://localhost', {
      PUBLIC_SUBMISSION_ALLOWED_ORIGINS: 'https://fitmacros.app,capacitor://localhost,https://localhost',
    }),
    true
  );
  assert.equal(
    isObservabilityOriginAllowed('https://localhost', {
      PUBLIC_SUBMISSION_ALLOWED_ORIGINS: 'https://fitmacros.app,capacitor://localhost,https://localhost',
    }),
    true
  );
  assert.equal(
    isObservabilityOriginAllowed('https://preview.local-credentialless.webcontainer.io', {
      PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS: 'https://*.local-credentialless.webcontainer.io',
    }),
    true
  );
});
