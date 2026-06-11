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
    'Welcome to fitmacros',
    '',
    greeting,
    '',
    'Your setup is complete. You can now start logging meals, reviewing your daily targets, and tracking your nutrition routine.',
    '',
    'Open fitmacros from the app to continue.',
    '',
    'Need help? Please use Contact or Feedback inside fitmacros so your request is routed properly.',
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
