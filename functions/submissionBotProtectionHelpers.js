const { defineSecret } = require('firebase-functions/params');
const { normalizeOrigin, parseAllowedOrigins, parseAllowedOriginPatterns } = require('./submissionSecurityHelpers');

const turnstileSecretKeySecret = defineSecret('TURNSTILE_SECRET_KEY');

function readSecretValue(secretDefinition, fallbackEnvName) {
  try {
    const secretValue = String(secretDefinition?.value?.() || '').trim();
    if (secretValue) return secretValue;
  } catch {
    // Secret values are only available at runtime when bound.
  }
  return String(process.env[fallbackEnvName] || '').trim();
}

function hostnameFromOrigin(origin = '') {
  const normalizedOrigin = normalizeOrigin(origin);
  if (!normalizedOrigin) return '';
  try {
    return new URL(normalizedOrigin).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function parseAllowedHostnames(value = '') {
  return Array.from(new Set(
    String(value || '')
      .split(',')
      .map((entry) => String(entry || '').trim().toLowerCase())
      .filter(Boolean)
  ));
}

function parseAllowedHostnameSuffixes(value = '') {
  return Array.from(new Set(
    String(value || '')
      .split(',')
      .map((entry) => String(entry || '').trim().toLowerCase())
      .map((entry) => entry.replace(/^\*\./, '').replace(/^\./, ''))
      .filter(Boolean)
  ));
}

function deriveHostnamesFromOrigins(origins = []) {
  return origins.map(hostnameFromOrigin).filter(Boolean);
}

function deriveHostnamesFromPatterns(patterns = []) {
  return patterns
    .map((pattern) => String(pattern || '').trim())
    .map((pattern) => pattern.replace(/^https?:\/\//i, '').replace(/:\*$/, '').replace(/\*.*$/, ''))
    .map((hostname) => hostname.toLowerCase().replace(/\/$/, ''))
    .filter(Boolean);
}

function readTurnstileConfig() {
  const allowedOrigins = parseAllowedOrigins(
    process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS ||
      process.env.PUBLIC_ALLOWED_ORIGINS ||
      process.env.PADDLE_ALLOWED_ORIGINS
  );
  const allowedOriginPatterns = parseAllowedOriginPatterns(
    process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS ||
      process.env.PUBLIC_ALLOWED_ORIGIN_PATTERNS
  );
  const configuredHostnames = parseAllowedHostnames(process.env.TURNSTILE_ALLOWED_HOSTNAMES);
  const derivedHostnames = [
    ...deriveHostnamesFromOrigins(allowedOrigins),
    ...deriveHostnamesFromPatterns(allowedOriginPatterns),
  ];

  return {
    secretKey: readSecretValue(turnstileSecretKeySecret, 'TURNSTILE_SECRET_KEY'),
    allowedHostnames: Array.from(new Set([...configuredHostnames, ...derivedHostnames])),
    allowedHostnameSuffixes: parseAllowedHostnameSuffixes(process.env.TURNSTILE_ALLOWED_HOSTNAME_SUFFIXES),
  };
}

function isTurnstileConfigured(config = readTurnstileConfig()) {
  return Boolean(config.secretKey);
}

function isAllowedTurnstileHostname(hostname = '', allowedHostnames = [], allowedHostnameSuffixes = []) {
  const normalizedHostname = String(hostname || '').trim().toLowerCase();
  if (!normalizedHostname) return false;
  if (Array.isArray(allowedHostnames) && allowedHostnames.includes(normalizedHostname)) return true;
  return Array.isArray(allowedHostnameSuffixes) && allowedHostnameSuffixes.some((suffix) => (
    normalizedHostname === suffix || normalizedHostname.endsWith(`.${suffix}`)
  ));
}

async function verifyTurnstileToken({ token = '', remoteIp = '', expectedAction = '' } = {}) {
  const config = readTurnstileConfig();
  if (!isTurnstileConfigured(config)) throw new Error('Bot protection is not configured yet.');

  const normalizedToken = String(token || '').trim();
  if (!normalizedToken) throw new Error('Bot protection check is required.');

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: config.secretKey,
      response: normalizedToken,
      remoteip: String(remoteIp || '').trim() || undefined,
    }),
  });

  if (!response.ok) throw new Error('Bot protection verification failed.');
  const payload = await response.json();
  if (!payload?.success) {
    const errorCodes = Array.isArray(payload?.['error-codes']) ? payload['error-codes'].join(', ') : '';
    throw new Error(errorCodes ? `Bot protection failed: ${errorCodes}` : 'Bot protection failed.');
  }
  if (expectedAction && payload?.action !== expectedAction) {
    throw new Error('Bot protection verification could not be confirmed.');
  }
  if (!isAllowedTurnstileHostname(payload?.hostname, config.allowedHostnames, config.allowedHostnameSuffixes)) {
    throw new Error('Bot protection host could not be confirmed.');
  }
  return payload;
}

module.exports = {
  turnstileSecretKeySecret,
  hostnameFromOrigin,
  parseAllowedHostnames,
  parseAllowedHostnameSuffixes,
  readTurnstileConfig,
  isTurnstileConfigured,
  isAllowedTurnstileHostname,
  verifyTurnstileToken,
};
