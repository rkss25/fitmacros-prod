const BRAND_NAME = 'fitmacros';
const DARK_SURFACE = '#1d1d1f';
const PAGE_BACKGROUND = '#ffffff';
const BODY_BACKGROUND = '#ffffff';
const TEXT_COLOR = '#15181c';
const MUTED_TEXT_COLOR = '#6b7280';
const BORDER_COLOR = 'rgba(21, 24, 28, 0.14)';
const BORDER_SOFT_COLOR = 'rgba(21, 24, 28, 0.08)';
const SOFT_SURFACE = '#f8f9fb';
const ACCENT = '#00e676';
const ACCENT_STRONG = '#00c853';
const ACCENT_CONTRAST = '#06110a';

function escapeHtml(value = '') {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nl2br(value = '') {
  return escapeHtml(value).replace(/\r?\n/g, '<br>');
}

function formatEmailDate(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return escapeHtml(String(value || ''));
  return date.toISOString();
}

function formatBytes(bytes = 0) {
  const value = Number(bytes || 0);
  if (!Number.isFinite(value) || value <= 0) return '0 B';
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function firstConfiguredOrigin(value = '') {
  return String(value || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .find((entry) => /^https:\/\//i.test(entry)) || '';
}

function getFitmacrosAppUrl() {
  return String(
    process.env.FITMACROS_APP_URL ||
    process.env.APP_BASE_URL ||
    process.env.PUBLIC_APP_ORIGIN ||
    firstConfiguredOrigin(process.env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS) ||
    firstConfiguredOrigin(process.env.PUBLIC_ALLOWED_ORIGINS) ||
    'https://fitmacros.app'
  ).trim().replace(/\/$/, '');
}

function getFitmacrosLogoUrl(appUrl = getFitmacrosAppUrl()) {
  const baseUrl = String(appUrl || getFitmacrosAppUrl()).trim().replace(/\/$/, '');
  return `${baseUrl}/brand/fitmacros-mark-email.png`;
}

function buildBrandHeader() {
  const logoUrl = escapeHtml(getFitmacrosLogoUrl());

  return `<table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto;border-collapse:collapse;">
    <tr>
      <td style="width:24px;padding:0 5px 0 0;vertical-align:middle;">
        <img src="${logoUrl}" width="24" height="24" alt="fitmacros" style="display:block;width:24px;height:24px;border:0;outline:none;text-decoration:none;">
      </td>
      <td style="vertical-align:middle;color:#ffffff;font-size:18px;line-height:1;font-weight:650;letter-spacing:-0.03em;text-align:left;">
        ${BRAND_NAME}
      </td>
    </tr>
  </table>`;
}

function buildEmailShell({ preview = '', title = '', children = '', footer = `© 2026 ${BRAND_NAME}. All Rights Reserved.` } = {}) {
  const escapedPreview = escapeHtml(preview || title || `${BRAND_NAME} message`);
  const escapedTitle = escapeHtml(title || BRAND_NAME);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapedTitle}</title>
  </head>
  <body style="margin:0;padding:0;background:${PAGE_BACKGROUND};color:${TEXT_COLOR};font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;-webkit-text-size-adjust:100%;text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapedPreview}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;margin:0;background:${PAGE_BACKGROUND};border-collapse:collapse;">
      <tr>
        <td align="center" style="background:${DARK_SURFACE};padding:20px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;border-collapse:collapse;">
            <tr>
              <td align="center" style="text-align:center;color:#ffffff;">
                ${buildBrandHeader()}
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td align="center" style="padding:30px 18px;background:${BODY_BACKGROUND};">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;border-collapse:collapse;text-align:left;">
            <tr>
              <td style="padding:0;color:${TEXT_COLOR};font-size:15px;line-height:1.6;text-align:left;">
                ${children}
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td align="center" style="background:${DARK_SURFACE};padding:18px;color:#ffffff;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;border-collapse:collapse;">
            <tr>
              <td align="center" style="color:#f5f5f5;font-size:12px;line-height:1.5;text-align:center;font-weight:400;">
                ${footer}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildTitle(title = '') {
  return `<h1 style="margin:0;color:${TEXT_COLOR};font-size:26px;line-height:1.22;font-weight:700;letter-spacing:-0.02em;">${escapeHtml(title)}</h1>
  <div style="width:48px;height:3px;background:${ACCENT};border-radius:999px;margin:12px 0 24px;font-size:1px;line-height:1px;">&nbsp;</div>`;
}

function buildInfoGrid(rows = []) {
  const visibleRows = rows.filter((row) => row && row.label && row.value !== undefined && row.value !== null && String(row.value).trim() !== '');
  if (!visibleRows.length) return '';

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;margin:0 0 24px;border:1px solid ${BORDER_COLOR};">
    ${visibleRows.map((row, index) => `
      <tr>
        <td style="width:34%;padding:12px 14px;border-bottom:${index === visibleRows.length - 1 ? '0' : `1px solid ${BORDER_SOFT_COLOR}`};color:${TEXT_COLOR};font-size:14px;font-weight:600;line-height:1.45;vertical-align:top;">${escapeHtml(row.label)}</td>
        <td style="padding:12px 14px;border-bottom:${index === visibleRows.length - 1 ? '0' : `1px solid ${BORDER_SOFT_COLOR}`};color:${TEXT_COLOR};font-size:14px;font-weight:400;line-height:1.45;vertical-align:top;word-break:break-word;">${escapeHtml(row.value)}</td>
      </tr>`).join('')}
  </table>`;
}

function buildAttachmentListHtml(attachments = []) {
  if (!attachments.length) {
    return `<p style="margin:0;color:${MUTED_TEXT_COLOR};font-size:14px;line-height:1.6;">No attachments included.</p>`;
  }

  return `<div style="margin:0;color:${TEXT_COLOR};font-size:14px;line-height:1.65;">
    ${attachments.map((attachment) => `<div style="margin:0 0 4px;">${escapeHtml(attachment.filename || 'attachment')} — ${escapeHtml(formatBytes(attachment.size))}</div>`).join('')}
    <p style="margin:8px 0 0;color:${MUTED_TEXT_COLOR};font-size:13px;line-height:1.6;">Files are attached to this email.</p>
  </div>`;
}

function buildSection({ title = '', body = '' } = {}) {
  return `<div style="margin:0 0 24px;">
    <h2 style="margin:0 0 10px;color:${TEXT_COLOR};font-size:17px;line-height:1.35;font-weight:700;">${escapeHtml(title)}</h2>
    ${body}
  </div>`;
}

function buildMessageBox(message = '') {
  return `<div style="padding:16px;border:1px solid ${BORDER_COLOR};background:${SOFT_SURFACE};color:${TEXT_COLOR};font-size:15px;line-height:1.65;word-break:break-word;">${nl2br(message)}</div>`;
}


function buildCtaButton({ href = '', label = 'Open fitmacros' } = {}) {
  const safeHref = escapeHtml(href);
  const safeLabel = escapeHtml(label);

  return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 26px;border-collapse:collapse;">
    <tr>
      <td bgcolor="${ACCENT}" style="background:${ACCENT};border-radius:0;text-align:center;">
        <a href="${safeHref}" style="display:inline-block;padding:13px 24px;color:${ACCENT_CONTRAST};text-decoration:none;font-size:15px;line-height:1.3;font-weight:700;">${safeLabel}</a>
      </td>
    </tr>
  </table>`;
}

function buildFallbackLinkBox({ href = '', label = 'Copy and paste this link into your browser:' } = {}) {
  const safeHref = escapeHtml(href);

  return `<div style="margin:0 0 24px;padding:14px;border:1px solid ${BORDER_COLOR};background:${SOFT_SURFACE};">
    <p style="margin:0 0 8px;color:${MUTED_TEXT_COLOR};font-size:13px;line-height:1.5;">${escapeHtml(label)}</p>
    <p style="margin:0;color:${TEXT_COLOR};font-size:13px;line-height:1.6;word-break:break-all;"><a href="${safeHref}" style="color:${TEXT_COLOR};text-decoration:underline;">${safeHref}</a></p>
  </div>`;
}

function buildSecurityNote(text = '') {
  return `<p style="margin:0;color:${MUTED_TEXT_COLOR};font-size:13px;line-height:1.6;">${escapeHtml(text)}</p>`;
}

function formatSubjectTimestamp(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = String(date.getUTCDate()).padStart(2, '0');
  const year = date.getUTCFullYear();
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${year} ${month} ${day} ${hours}:${minutes} UTC`;
}

function buildMagicLinkSignInSubject({ requestedAt = new Date() } = {}) {
  const timestamp = formatSubjectTimestamp(requestedAt);
  return timestamp
    ? `Sign in to ${BRAND_NAME} — ${timestamp}`
    : `Sign in to ${BRAND_NAME}`;
}

function buildMagicLinkSignInText({ email = '', signInLink = '', requestedAt = new Date() } = {}) {
  const safeEmail = String(email || '').trim();
  const safeLink = String(signInLink || '').trim();
  const timestamp = formatSubjectTimestamp(requestedAt);
  const requestedCopy = timestamp ? ` requested at ${timestamp}` : '';

  return [
    `Sign in to ${BRAND_NAME}`,
    '',
    `We received a request to sign in to ${BRAND_NAME}${requestedCopy}.`,
    safeEmail ? `This link is for ${safeEmail}.` : '',
    '',
    'Open this link to continue:',
    safeLink,
    '',
    'If you did not request this link, you can safely ignore this email.',
    '',
    `Your ${BRAND_NAME} team`,
  ].filter((line) => line !== '').join('\n');
}

function buildMagicLinkSignInHtml({ email = '', signInLink = '', requestedAt = new Date() } = {}) {
  const safeEmail = String(email || '').trim();
  const timestamp = formatSubjectTimestamp(requestedAt);
  const requestedCopy = timestamp ? ` requested at ${timestamp}` : '';
  const title = `Sign in to ${BRAND_NAME}`;
  const preview = `Open your secure ${BRAND_NAME} sign-in link.`;
  const greeting = 'Hi,';
  const emailCopy = safeEmail
    ? `This secure link is for <strong style="font-weight:600;">${escapeHtml(safeEmail)}</strong>.`
    : 'This secure link is for your fitmacros account.';

  const children = [
    buildTitle(title),
    `<p style="margin:0 0 18px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">${greeting}</p>`,
    `<p style="margin:0 0 18px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">We received a request to sign in to <strong style="font-weight:600;">${BRAND_NAME}</strong>${escapeHtml(requestedCopy)}.</p>`,
    `<p style="margin:0 0 24px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">${emailCopy}</p>`,
    buildCtaButton({ href: signInLink, label: 'Sign in to fitmacros' }),
    buildFallbackLinkBox({ href: signInLink }),
    buildSecurityNote('If you did not request this link, you can safely ignore this email.'),
  ].join('');

  return buildEmailShell({
    title,
    preview,
    children,
  });
}

function buildTechnicalContext(userAgent = '') {
  return buildInfoGrid([
    { label: 'Browser / Device', value: userAgent || 'Not captured' },
  ]);
}

function buildPublicSubmissionHtml({ type = 'Contact', title = '', topicLabel = 'Topic', topic = '', name = '', email = '', accountContext = '', route = '', userAgent = '', attachments = [], message = '', submittedAt = new Date(), uid = '', signedInEmail = '' } = {}) {
  const safeType = String(type || 'Submission');
  const lowerType = safeType.toLowerCase();
  const submissionTitle = title || `${lowerType} submission`;
  const isFeedback = lowerType === 'feedback';
  const metadataRows = [
    { label: isFeedback ? 'Feedback type' : topicLabel, value: topic },
    { label: 'Submitted by', value: email },
    { label: 'Alias', value: name },
    { label: 'Signed-in email', value: signedInEmail || (isFeedback ? email : '') },
    { label: 'Existing user', value: accountContext ? 'Yes' : (isFeedback || uid ? 'Yes' : '') },
    { label: 'UID', value: uid || '' },
    { label: 'Submitted at', value: formatEmailDate(submittedAt) },
    { label: 'Route', value: route || (isFeedback ? '/feedback' : '/contact') },
  ];

  const children = [
    buildTitle(submissionTitle),
    `<p style="margin:0 0 20px;color:${TEXT_COLOR};font-size:15px;line-height:1.6;">A new ${escapeHtml(lowerType)} form has been submitted through <strong style="font-weight:600;">${BRAND_NAME}</strong>.</p>`,
    buildInfoGrid(metadataRows),
    buildSection({ title: 'Message', body: buildMessageBox(message) }),
    buildSection({ title: 'Attachments', body: buildAttachmentListHtml(attachments) }),
    buildSection({ title: 'Technical context', body: buildTechnicalContext(userAgent) }),
  ].join('');

  return buildEmailShell({
    title: submissionTitle,
    preview: `${safeType}: ${topic || email || 'new message'}`,
    children,
  });
}


function buildPublicSubmissionConfirmationHtml({ type = 'Contact', topicLabel = 'Category', topic = '', alias = '', message = '', attachments = [] } = {}) {
  const safeType = String(type || 'Contact');
  const lowerType = safeType.toLowerCase();
  const isFeedback = lowerType === 'feedback';
  const title = isFeedback ? 'Thanks for your feedback' : 'We received your inquiry';
  const preview = isFeedback
    ? 'Thanks for sharing feedback with fitmacros.'
    : 'Your fitmacros inquiry has been received.';
  const greeting = alias ? `Hi ${escapeHtml(alias)},` : 'Hi,';
  const categoryLabel = topicLabel || (isFeedback ? 'Feedback type' : 'Category');
  const bodyCopy = isFeedback
    ? 'Thanks for sharing feedback with fitmacros. We received your message and will review it as we improve the product.'
    : 'Thanks for contacting fitmacros. We received your message and will review it.';
  const followUpCopy = isFeedback
    ? 'For follow-ups, please use Feedback inside fitmacros so your request stays routed properly.'
    : 'For follow-ups, please use Contact inside fitmacros so your request stays routed properly.';

  const confirmationRows = [{ label: categoryLabel, value: topic }];
  const attachmentNames = Array.isArray(attachments)
    ? attachments.map((attachment) => attachment?.filename || attachment?.name || '').filter(Boolean)
    : [];

  const children = [
    buildTitle(title),
    `<p style="margin:0 0 18px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">${greeting}</p>`,
    `<p style="margin:0 0 22px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">${escapeHtml(bodyCopy)}</p>`,
    buildInfoGrid(confirmationRows),
    message ? buildSection({ title: 'Message', body: buildMessageBox(message) }) : '',
    buildSection({
      title: 'Attachments',
      body: attachmentNames.length
        ? `<div style="margin:0;color:${TEXT_COLOR};font-size:14px;line-height:1.65;">${attachmentNames.map((filename) => `<div style="margin:0 0 4px;">${escapeHtml(filename)}</div>`).join('')}</div>`
        : `<p style="margin:0;color:${MUTED_TEXT_COLOR};font-size:14px;line-height:1.6;">No attachments included.</p>`,
    }),
    `<p style="margin:0;color:${TEXT_COLOR};font-size:15px;line-height:1.65;">${escapeHtml(followUpCopy)}</p>`,
  ].join('');

  return buildEmailShell({
    title,
    preview,
    children,
  });
}

function buildWelcomeHtml({ alias = '', appUrl = getFitmacrosAppUrl() } = {}) {
  const greeting = alias ? `Hi ${escapeHtml(alias)},` : 'Hi,';
  const safeAppUrl = escapeHtml(appUrl || getFitmacrosAppUrl());
  const children = `
    ${buildTitle('Welcome to fitmacros')}
    <p style="margin:0 0 18px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">${greeting}</p>
    <p style="margin:0 0 24px;color:${TEXT_COLOR};font-size:16px;line-height:1.65;">Your setup is complete. You can now start logging meals, reviewing your daily targets, and tracking your nutrition routine.</p>
    <div style="margin:0 0 28px;padding:18px;border:1px solid ${BORDER_COLOR};background:${BODY_BACKGROUND};">
      <h2 style="margin:0 0 14px;color:${TEXT_COLOR};font-size:17px;line-height:1.35;font-weight:700;">What you can do now</h2>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;">
        ${[
          'Log meals and keep your daily nutrition visible.',
          'Review your calorie, protein, carb, and fat targets.',
          'Build a clearer picture of your routine over time.',
        ].map((item, index) => `<tr>
          <td style="width:18px;padding:10px 10px 10px 0;color:${ACCENT};font-size:18px;line-height:1;vertical-align:top;">•</td>
          <td style="padding:10px 0;color:${TEXT_COLOR};font-size:15px;line-height:1.6;border-bottom:${index === 2 ? '0' : `1px solid ${BORDER_SOFT_COLOR}`};">${escapeHtml(item)}</td>
        </tr>`).join('')}
      </table>
    </div>
${buildCtaButton({ href: safeAppUrl, label: 'Open fitmacros' })}
    <p style="margin:0;color:${TEXT_COLOR};font-size:15px;line-height:1.65;">Need help? Please use Contact or Feedback inside fitmacros so your request is routed properly.</p>`;

  return buildEmailShell({
    title: 'Welcome to fitmacros',
    preview: 'Your fitmacros setup is complete.',
    children,
  });
}

module.exports = {
  escapeHtml,
  nl2br,
  formatBytes,
  getFitmacrosAppUrl,
  getFitmacrosLogoUrl,
  buildAttachmentListHtml,
  buildInfoGrid,
  buildMessageBox,
  buildCtaButton,
  buildFallbackLinkBox,
  buildSecurityNote,
  buildMagicLinkSignInSubject,
  buildMagicLinkSignInText,
  buildMagicLinkSignInHtml,
  buildPublicSubmissionHtml,
  buildPublicSubmissionConfirmationHtml,
  buildWelcomeHtml,
};
