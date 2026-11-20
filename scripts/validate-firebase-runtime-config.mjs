#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLACEHOLDER = /^(?:your[_-]|replace[_-]|changeme|example|placeholder|<|\$\{|todo\b|test_value\b)/i;
const REQUIRED_KEYS = Object.freeze([
  'PADDLE_ENV',
  'REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS',
  'PADDLE_ALLOWED_ORIGINS',
  'FITMACROS_APP_URL',
  'PADDLE_PREMIUM_MONTHLY_PRICE_ID',
  'PADDLE_PREMIUM_ANNUAL_PRICE_ID',
  'RESEND_FROM_EMAIL',
  'RESEND_TO_EMAIL',
  'TURNSTILE_ALLOWED_HOSTNAMES',
]);

export function parseRuntimeEnv(text = '') {
  const values = {};
  const duplicates = [];
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '').trim();
    }
    if (Object.hasOwn(values, key)) duplicates.push(key);
    values[key] = value;
  }
  return { values, duplicates };
}

function isConfigured(value) {
  return Boolean(value && String(value).trim() && !PLACEHOLDER.test(String(value).trim()));
}

function isAllowedAppUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateOriginList(value) {
  const origins = String(value || '').split(',').map(s => s.trim()).filter(Boolean);
  return origins.length > 0 && origins.every(origin => {
    try {
      const url = new URL(origin);
      const isNativeLocal = (url.protocol === 'capacitor:' && url.hostname === 'localhost');
      const isLocalHttp = url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname);
      return (url.protocol === 'https:' || isNativeLocal || isLocalHttp)
        && !url.username && !url.password && (url.pathname === '/' || url.pathname === '') && !url.search && !url.hash;
    } catch { return false; }
  });
}

export function validateFirebaseRuntimeConfig(values = {}, options = {}) {
  const errors = [];
  for (const key of REQUIRED_KEYS) if (!isConfigured(values[key])) errors.push(key + ': required non-secret setting is missing or placeholder');

  if (!isConfigured(values.PUBLIC_SUBMISSION_ALLOWED_ORIGINS) && !isConfigured(values.PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS)) {
    errors.push('PUBLIC_SUBMISSION_ALLOWED_ORIGINS: an explicit public submission origin policy is required');
  }
  if (isConfigured(values.PADDLE_ENV) && !['sandbox','live'].includes(values.PADDLE_ENV.trim().toLowerCase())) {
    errors.push('PADDLE_ENV: expected sandbox or live');
  }
  if (isConfigured(values.REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS)) {
    const environments = values.REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS.split(',').map(s => s.trim().toUpperCase());
    if (environments.length !== 1 || !['PRODUCTION','SANDBOX'].includes(environments[0])) {
      errors.push('REVENUECAT_WEBHOOK_ALLOWED_ENVIRONMENTS: require exactly one isolated environment');
    }
  }
  if (isConfigured(values.PADDLE_ALLOWED_ORIGINS) && !validateOriginList(values.PADDLE_ALLOWED_ORIGINS)) {
    errors.push('PADDLE_ALLOWED_ORIGINS: invalid allowed origin list');
  }
  if (isConfigured(values.PUBLIC_SUBMISSION_ALLOWED_ORIGINS) && !validateOriginList(values.PUBLIC_SUBMISSION_ALLOWED_ORIGINS)) {
    errors.push('PUBLIC_SUBMISSION_ALLOWED_ORIGINS: invalid allowed origin list');
  }
  if (isConfigured(values.OBSERVABILITY_ALLOWED_ORIGINS) && !validateOriginList(values.OBSERVABILITY_ALLOWED_ORIGINS)) {
    errors.push('OBSERVABILITY_ALLOWED_ORIGINS: invalid allowed origin list');
  }
  if (isConfigured(values.FITMACROS_APP_URL) && !isAllowedAppUrl(values.FITMACROS_APP_URL)) {
    errors.push('FITMACROS_APP_URL: an HTTPS app URL is required');
  }
  for (const key of ['PADDLE_PREMIUM_MONTHLY_PRICE_ID','PADDLE_PREMIUM_ANNUAL_PRICE_ID']) {
    if (isConfigured(values[key]) && !/^pri_[a-zA-Z0-9_]+$/.test(values[key])) errors.push(key + ': expected Paddle price identifier');
  }
  if (isConfigured(values.RESEND_FROM_EMAIL) && !/^\S+@\S+\.\S+$/.test(values.RESEND_FROM_EMAIL)) {
    errors.push('RESEND_FROM_EMAIL: expected email address');
  }
  if (isConfigured(values.RESEND_TO_EMAIL) && !/^\S+@\S+\.\S+$/.test(values.RESEND_TO_EMAIL)) {
    errors.push('RESEND_TO_EMAIL: expected email address');
  }
  if (isConfigured(values.TURNSTILE_ALLOWED_HOSTNAMES)
    && values.TURNSTILE_ALLOWED_HOSTNAMES.split(',').some(value=>!/^[a-z0-9.-]+$/i.test(value.trim()))) {
    errors.push('TURNSTILE_ALLOWED_HOSTNAMES: expected comma-separated hostnames without scheme');
  }
  if (Array.isArray(options.duplicates)) {
    for (const key of new Set(options.duplicates)) errors.push(key + ': duplicate setting');
  }
  return errors;
}

export function readAndValidateFirebaseRuntimeFile(filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return ['functions/.env: missing required local non-secret runtime configuration'];
  }
  const parsed = parseRuntimeEnv(fs.readFileSync(filePath, 'utf8'));
  return validateFirebaseRuntimeConfig(parsed.values, { duplicates: parsed.duplicates });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 2 || (args.length === 2 && args[0] !== '--file') || args.length === 1) {
    console.error('Usage: node scripts/validate-firebase-runtime-config.mjs [--file functions/.env]');
    process.exit(2);
  }
  const filePath = path.resolve(REPO_ROOT, args.length ? args[1] : 'functions/.env');
  const failures = readAndValidateFirebaseRuntimeFile(filePath);
  if (failures.length > 0) {
    // Never echo values, full file contents, or private credentials.
    console.error('Firebase non-secret runtime configuration preflight failed:');
    failures.forEach(issue => console.error('- ' + issue));
    process.exit(1);
  }
  console.log('Firebase non-secret runtime configuration preflight passed. Secret Manager readiness requires separate metadata-only verification.');
}
