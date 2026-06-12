const logger = require('firebase-functions/logger');
const { sendStructuredEmail, readResendConfig } = require('./resendHelpers');
const { requireAllowedValue, requireValidEmail, trimText } = require('./submissionSecurityHelpers');
const { normalizeSubmittedAttachments, buildAttachmentSummaryLines } = require('./submissionAttachmentHelpers');
const { validatePublicSubmissionMessageQuality } = require('./submissionMessageQualityHelpers');
const { buildPublicSubmissionConfirmationHtml, buildPublicSubmissionHtml } = require('./emailTemplateHelpers');

const allowedTopics = ['Billing / Account', 'Business Inquiry', 'Partnership', 'Press / Media', 'General Inquiry'];

function getContactSubject(topic = '', email = '') {
  const suffix = email ? ` — ${email}` : '';
  switch (String(topic).trim()) {
    case 'Billing / Account': return `[fitmacros contact] Billing / Account${suffix}`;
    case 'Business Inquiry': return `[fitmacros contact] Business Inquiry${suffix}`;
    case 'Partnership': return `[fitmacros contact] Partnership${suffix}`;
    case 'Press / Media': return `[fitmacros contact] Press / Media${suffix}`;
    default: return `[fitmacros contact] General Inquiry${suffix}`;
  }
}

function validateContactPayload(body = {}) {
  const name = trimText(body.name, 120);
  const email = trimText(body.email, 160);
  const topic = trimText(body.topic, 80);
  const message = trimText(body.message, 3000);
  const accountContext = trimText(body.accountContext, 240);
  const attachmentResult = normalizeSubmittedAttachments(body.attachments);
  if (!name) return { error: 'Name is required.' };
  if (!requireValidEmail(email)) return { error: 'A valid email is required.' };
  if (!requireAllowedValue(topic, allowedTopics)) return { error: 'A valid topic is required.' };
  const messageIssue = validatePublicSubmissionMessageQuality(message);
  if (messageIssue) return { error: messageIssue };
  if (attachmentResult.error) return { error: attachmentResult.error };
  return { value: { name, email, topic, message, accountContext, attachments: attachmentResult.value } };
}

function buildContactConfirmationText(payload = {}) {
  return [
    'We received your fitmacros inquiry',
    '',
    payload.name ? `Hi ${payload.name},` : 'Hi,',
    '',
    'Thanks for contacting fitmacros. We received your message and will review it.',
    '',
    `Category: ${payload.topic || 'General Inquiry'}`,
    '',
    'Message:',
    payload.message || '',
    '',
    ...buildAttachmentSummaryLines(payload.attachments || []),
    '',
    'For follow-ups, please use Contact inside fitmacros so your request stays routed properly.',
  ].join('\n');
}

async function sendContactConfirmation(payload, supportEmail = '') {
  const html = buildPublicSubmissionConfirmationHtml({
    type: 'Contact',
    topicLabel: 'Category',
    topic: payload.topic,
    alias: payload.name,
    message: payload.message,
    attachments: payload.attachments,
  });

  return sendStructuredEmail({
    to: payload.email,
    bcc: supportEmail,
    subject: 'We received your fitmacros inquiry',
    text: buildContactConfirmationText(payload),
    html,
    tags: {
      provider: 'fitmacros',
      channel: 'contact',
      type: 'confirmation',
    },
  });
}

async function deliverContactSubmission(payload, extra = {}) {
  const subject = getContactSubject(payload.topic, payload.email);
  const submittedAt = new Date();
  const text = [
    `Submission Type: Contact`,
    `Topic: ${payload.topic}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Existing User Context: ${payload.accountContext || 'Not provided'}`,
    `Submitted At: ${submittedAt.toISOString()}`,
    `Route: ${extra.route || '/contact'}`,
    `Browser/User Agent: ${extra.userAgent || 'Not captured'}`,
    ...buildAttachmentSummaryLines(payload.attachments),
    '',
    'Message:',
    payload.message,
  ].join('\n');
  const html = buildPublicSubmissionHtml({
    type: 'Contact',
    title: 'Contact submission',
    topicLabel: 'Topic',
    topic: payload.topic,
    name: payload.name,
    email: payload.email,
    accountContext: payload.accountContext || 'Not provided',
    route: extra.route || '/contact',
    userAgent: extra.userAgent || 'Not captured',
    attachments: payload.attachments,
    message: payload.message,
    submittedAt,
  });
  const supportEmailResult = await sendStructuredEmail({
    subject,
    replyTo: payload.email,
    text,
    html,
    attachments: payload.attachments,
    tags: {
      provider: 'fitmacros',
      channel: 'contact',
      type: 'internal',
    },
  });

  let confirmationEmailResult = null;
  const supportEmail = readResendConfig().toEmail;
  try {
    confirmationEmailResult = await sendContactConfirmation(payload, supportEmail);
  } catch (error) {
    logger.warn('contact_confirmation_email_failed', {
      email: payload.email,
      topic: payload.topic,
      message: error?.message || '',
    });
  }

  return { subject, supportEmailId: supportEmailResult?.id || '', confirmationEmailId: confirmationEmailResult?.id || '' };
}

module.exports = {
  allowedTopics,
  buildContactConfirmationText,
  getContactSubject,
  validateContactPayload,
  deliverContactSubmission,
  sendContactConfirmation,
};
