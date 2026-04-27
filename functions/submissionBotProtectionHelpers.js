const { defineSecret } = require('firebase-functions/params');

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

function readTurnstileConfig() {
  return { secretKey: readSecretValue(turnstileSecretKeySecret, 'TURNSTILE_SECRET_KEY') };
}

function isTurnstileConfigured(config = readTurnstileConfig()) {
  return Boolean(config.secretKey);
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
  if (expectedAction && payload?.action && payload.action !== expectedAction) {
    throw new Error('Bot protection verification could not be confirmed.');
  }
  return payload;
}

module.exports = {
  turnstileSecretKeySecret,
  readTurnstileConfig,
  isTurnstileConfigured,
  verifyTurnstileToken,
};
