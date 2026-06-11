const { sendStructuredEmail, readResendConfig } = require('./resendHelpers');
const { buildWelcomeHtml } = require('./emailTemplateHelpers');

function trimText(value = '', maxLength = 320) {
  return String(value || '').trim().slice(0, maxLength);
}

function getProfileAlias(userRecord = {}) {
  const profile = userRecord?.profile && typeof userRecord.profile === 'object' ? userRecord.profile : {};
  return trimText(profile.preferredName || profile.displayName || '', 120);
}

function buildWelcomeEmailText({ alias = '' } = {}) {
  const greeting = alias ? `Hi ${alias},` : 'Hi,';

  return [
    greeting,
    '',
    'Welcome to fitmacros — your setup is complete.',
    '',
    'You can now log meals, review your daily macro targets, and start building a clearer picture of your nutrition routine.',
    '',
    'Thanks for joining fitmacros.',
    '',
    '— fitmacros',
  ].join('\n');
}

async function deliverWelcomeEmail({ email = '', alias = '' } = {}) {
  const recipient = trimText(email, 320);
  if (!recipient) {
    throw new Error('A user email is required for the welcome email.');
  }

  const config = readResendConfig();

  await sendStructuredEmail({
    to: recipient,
    bcc: config.toEmail,
    subject: 'Welcome to fitmacros',
    text: buildWelcomeEmailText({ alias }),
    html: buildWelcomeHtml({ alias }),
  });
}

module.exports = {
  buildWelcomeEmailText,
  deliverWelcomeEmail,
  getProfileAlias,
};
