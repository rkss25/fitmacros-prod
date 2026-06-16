const { sendStructuredEmail, readResendConfig } = require('./resendHelpers');
const {
  buildMagicLinkSignInHtml,
  buildMagicLinkSignInSubject,
  buildMagicLinkSignInText,
} = require('./emailTemplateHelpers');
const { trimText, requireValidEmail } = require('./submissionSecurityHelpers');

function validateMagicLinkEmailPayload(body = {}) {
  const email = trimText(body.email, 320).toLowerCase();
  const continueUrl = trimText(body.continueUrl, 600);

  if (!requireValidEmail(email)) {
    return { error: 'Enter a valid email address to continue.' };
  }

  if (!continueUrl || !/^https:\/\//i.test(continueUrl)) {
    return { error: 'A secure return URL is required.' };
  }

  return { value: { email, continueUrl } };
}

function buildMagicLinkActionCodeSettings({ continueUrl = '' } = {}) {
  return {
    url: continueUrl,
    handleCodeInApp: true,
  };
}

async function deliverMagicLinkSignInEmail({ email = '', signInLink = '', requestedAt = new Date() } = {}) {
  const recipient = trimText(email, 320).toLowerCase();
  const link = trimText(signInLink, 4000);

  if (!requireValidEmail(recipient)) {
    throw new Error('A valid email is required for magic-link sign-in.');
  }

  if (!link) {
    throw new Error('A sign-in link is required for magic-link sign-in.');
  }

  const subject = buildMagicLinkSignInSubject({ requestedAt });
  const text = buildMagicLinkSignInText({ email: recipient, signInLink: link, requestedAt });
  const html = buildMagicLinkSignInHtml({ email: recipient, signInLink: link, requestedAt });

  return sendStructuredEmail({
    to: recipient,
    subject,
    text,
    html,
    tags: {
      type: 'auth',
      flow: 'magic_link',
    },
  });
}

module.exports = {
  validateMagicLinkEmailPayload,
  buildMagicLinkActionCodeSettings,
  deliverMagicLinkSignInEmail,
  readResendConfig,
};
