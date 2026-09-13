const { sendStructuredEmail, readResendConfig } = require('./resendHelpers');
const {
  buildMagicLinkSignInHtml,
  buildMagicLinkSignInSubject,
  buildMagicLinkSignInText,
} = require('./emailTemplateHelpers');
const { trimText, requireValidEmail } = require('./submissionSecurityHelpers');

const NATIVE_APP_IDENTITIES = Object.freeze({
  development: 'app.fitmacros.app.dev',
  preview: 'app.fitmacros.app.preview',
  production: 'app.fitmacros.app',
});
const ALLOWED_CLIENT_PLATFORMS = Object.freeze(['web', 'ios', 'android']);
const ALLOWED_APP_VARIANTS = Object.freeze(Object.keys(NATIVE_APP_IDENTITIES));

function validateMagicLinkEmailPayload(body = {}) {
  const email = trimText(body.email, 320).toLowerCase();
  const continueUrl = trimText(body.continueUrl, 600);
  const platform = trimText(body.platform || 'web', 20).toLowerCase();
  const appVariant = trimText(body.appVariant || 'production', 30).toLowerCase();

  if (!requireValidEmail(email)) {
    return { error: 'Enter a valid email address to continue.' };
  }

  if (!continueUrl || !/^https:\/\//i.test(continueUrl)) {
    return { error: 'A secure return URL is required.' };
  }

  if (!ALLOWED_CLIENT_PLATFORMS.includes(platform)) {
    return { error: 'Unsupported email sign-in platform.' };
  }

  if (!ALLOWED_APP_VARIANTS.includes(appVariant)) {
    return { error: 'Unsupported email sign-in app variant.' };
  }

  return { value: { email, continueUrl, platform, appVariant } };
}

function buildMagicLinkActionCodeSettings({
  continueUrl = '',
  platform = 'web',
  appVariant = 'production',
} = {}) {
  const settings = {
    url: continueUrl,
    handleCodeInApp: true,
  };
  const applicationId = NATIVE_APP_IDENTITIES[appVariant];

  if (platform === 'ios' && applicationId) {
    settings.iOS = { bundleId: applicationId };
  }

  if (platform === 'android' && applicationId) {
    settings.android = {
      packageName: applicationId,
      installApp: true,
    };
  }

  return settings;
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
  NATIVE_APP_IDENTITIES,
  validateMagicLinkEmailPayload,
  buildMagicLinkActionCodeSettings,
  deliverMagicLinkSignInEmail,
  readResendConfig,
};
