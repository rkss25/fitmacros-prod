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

function resolveRecipients(value, fallbackToEmail = '') {
  if (Array.isArray(value)) {
    return value.map((entry) => String(entry || '').trim()).filter(Boolean);
  }

  const normalized = String(value || '').trim();
  return normalized ? [normalized] : [fallbackToEmail].filter(Boolean);
}

function normalizeTags(tags = {}) {
  if (Array.isArray(tags)) {
    return tags
      .map((tag) => ({
        name: String(tag?.name || '').trim().slice(0, 50),
        value: String(tag?.value || '').trim().slice(0, 50),
      }))
      .filter((tag) => tag.name && tag.value);
  }

  if (!tags || typeof tags !== 'object') return [];

  return Object.entries(tags)
    .map(([name, value]) => ({
      name: String(name || '').trim().slice(0, 50),
      value: String(value || '').trim().slice(0, 50),
    }))
    .filter((tag) => tag.name && tag.value);
}

async function sendStructuredEmail({ to = '', bcc = '', subject, replyTo = '', text, html = '', attachments = [], tags = {} }) {
  const config = readResendConfig();
  if (!isResendConfigured(config)) {
    throw new Error('Resend email delivery is not configured yet.');
  }

  const recipients = resolveRecipients(to, config.toEmail);
  if (!recipients.length) {
    throw new Error('Resend recipient is not configured yet.');
  }

  const bccRecipients = resolveRecipients(bcc, '');
  const normalizedTags = normalizeTags(tags);
  const payload = {
    from: `fitmacros <${config.fromEmail}>`,
    to: recipients,
    subject,
    text,
  };
  if (html) payload.html = html;
  if (bccRecipients.length) payload.bcc = bccRecipients;
  if (replyTo) payload.reply_to = replyTo;
  if (Array.isArray(attachments) && attachments.length > 0) payload.attachments = attachments;
  if (normalizedTags.length) payload.tags = normalizedTags;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const responseText = await response.text().catch(() => '');
  let responseJson = {};
  if (responseText) {
    try {
      responseJson = JSON.parse(responseText);
    } catch {
      responseJson = {};
    }
  }

  if (!response.ok) {
    throw new Error(`Resend failed: ${responseText || response.status}`);
  }

  return {
    id: String(responseJson?.id || '').trim(),
    raw: responseJson,
  };
}

module.exports = { resendApiKeySecret, readResendConfig, isResendConfigured, sendStructuredEmail, normalizeTags };
