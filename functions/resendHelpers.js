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
    fromEmail: String(process.env.RESEND_FROM_EMAIL || '').trim(),
    toEmail: String(process.env.RESEND_TO_EMAIL || '').trim(),
  };
}

function isResendConfigured(config = readResendConfig()) {
  return Boolean(config.apiKey && config.fromEmail && config.toEmail);
}

async function sendStructuredEmail({ subject, replyTo = '', text, attachments = [] }) {
  const config = readResendConfig();
  if (!isResendConfigured(config)) {
    throw new Error('Resend email delivery is not configured yet.');
  }

  const payload = {
    from: `fitmacros <${config.fromEmail}>`,
    to: [config.toEmail],
    subject,
    text,
  };
  if (replyTo) payload.reply_to = replyTo;
  if (Array.isArray(attachments) && attachments.length > 0) payload.attachments = attachments;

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

module.exports = { resendApiKeySecret, readResendConfig, isResendConfigured, sendStructuredEmail };
