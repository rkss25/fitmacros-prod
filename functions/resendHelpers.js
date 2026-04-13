const { defineSecret } = require('firebase-functions/params');

const resendApiKeySecret = defineSecret('RESEND_API_KEY');

function readSecretValue(secretDefinition, fallbackEnvName) {
  try {
    const secretValue = String(secretDefinition?.value?.() || '').trim();
    if (secretValue) return secretValue;
  } catch (_e) { /* secret unavailable — fall through to env var */ }
  return String(process.env[fallbackEnvName] || '').trim();
}

function readResendConfig() {
  return {
    apiKey: readSecretValue(resendApiKeySecret, 'RESEND_API_KEY'),
    fromEmail: String(process.env.RESEND_FROM_EMAIL || 'hello@fitmacros.app').trim(),
    toEmail: String(process.env.RESEND_TO_EMAIL || 'hello@fitmacros.app').trim(),
  };
}

async function sendStructuredEmail({ subject, replyTo = '', text }) {
  const config = readResendConfig();
  if (!config.apiKey) throw new Error('RESEND_API_KEY is not configured.');

  const payload = {
    from: `fitmacros <${config.fromEmail}>`,
    to: [config.toEmail],
    subject,
    text,
  };
  if (replyTo) payload.reply_to = replyTo;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Resend failed: ${body || response.status}`);
  }
}

module.exports = { resendApiKeySecret, readResendConfig, sendStructuredEmail };
