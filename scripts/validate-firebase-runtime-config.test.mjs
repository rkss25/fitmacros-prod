import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRuntimeEnv, validateFirebaseRuntimeConfig } from './validate-firebase-runtime-config.mjs';

const valid = {
  PADDLE_ENV: 'sandbox',
  REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS: 'SANDBOX',
  PADDLE_ALLOWED_ORIGINS: 'https://fitmacros.app',
  PUBLIC_SUBMISSION_ALLOWED_ORIGINS: 'https://fitmacros.app,capacitor://localhost,https://localhost',
  FITMACROS_APP_URL: 'https://fitmacros.app',
  PADDLE_PREMIUM_MONTHLY_PRICE_ID: 'pri_123abc',
  PADDLE_PREMIUM_ANNUAL_PRICE_ID: 'pri_456def',
  RESEND_FROM_EMAIL: 'no-reply@fitmacros.app',
  RESEND_TO_EMAIL: 'support@fitmacros.app',
  TURNSTILE_ALLOWED_HOSTNAMES: 'fitmacros.app,www.fitmacros.app',
};

test('comment-only or blank non-secret env is rejected rather than deployed', () => {
  const parsed = parseRuntimeEnv('# comment only\n\n');
  assert.ok(validateFirebaseRuntimeConfig(parsed.values).length >= 8);
  assert.ok(validateFirebaseRuntimeConfig({PADDLE_ENV: 'sandbox'}).some(item=>item.includes('PADDLE_ALLOWED_ORIGINS')));
});

test('valid server configuration and native-capable allowed origins pass', () => {
  assert.deepEqual(validateFirebaseRuntimeConfig(valid), []);
  const parsed = parseRuntimeEnv(Object.entries(valid).map(([k,v])=>k+'='+v).join('\n'));
  assert.deepEqual(validateFirebaseRuntimeConfig(parsed.values, { duplicates: parsed.duplicates }), []);
});

test('invalid production policy, insecure URLs and placeholder pricing are denied', () => {
  const errors=validateFirebaseRuntimeConfig({
    ...valid,
    PADDLE_ENV: 'production',
    REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS: 'SANDBOX,PRODUCTION',
    FITMACROS_APP_URL: 'http://fitmacros.app',
    PADDLE_PREMIUM_MONTHLY_PRICE_ID: 'placeholder',
  });
  assert.ok(errors.some(item=>item.startsWith('PADDLE_ENV:')));
  assert.ok(errors.some(item=>item.startsWith('REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS:')));
  assert.ok(errors.some(item=>item.startsWith('FITMACROS_APP_URL:')));
  assert.ok(errors.some(item=>item.startsWith('PADDLE_PREMIUM_MONTHLY_PRICE_ID:')));
});

test('duplicate settings are blocked and values are never returned in errors', () => {
  const parsed=parseRuntimeEnv('PADDLE_ENV=sandbox\nPADDLE_ENV=live\nPRIVATE_CREDENTIAL=synthetic_do_not_expose');
  const errors=validateFirebaseRuntimeConfig(parsed.values, { duplicates: parsed.duplicates });
  assert.ok(errors.some(item=>item.includes('duplicate setting')));
  assert.ok(!errors.join(' ').includes('synthetic_do_not_expose'));
});

test('missing optional trial and alternate-origin settings do not block deployment', () => {
  assert.deepEqual(validateFirebaseRuntimeConfig({
    ...valid,
    PADDLE_PREMIUM_MONTHLY_NO_TRIAL_PRICE_ID: '',
    PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS: '',
  }), []);
});
