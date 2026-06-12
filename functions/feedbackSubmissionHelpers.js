const logger = require('firebase-functions/logger');
const { sendStructuredEmail, readResendConfig } = require('./resendHelpers');
const { requireAllowedValue, requireValidEmail, trimText } = require('./submissionSecurityHelpers');
const { normalizeSubmittedAttachments, buildAttachmentSummaryLines } = require('./submissionAttachmentHelpers');
const { validatePublicSubmissionMessageQuality } = require('./submissionMessageQualityHelpers');
const { buildPublicSubmissionConfirmationHtml, buildPublicSubmissionHtml } = require('./emailTemplateHelpers');

const allowedFeedbackTypes = ['Feature Request', 'Bug Report', 'UX Feedback', 'General Suggestion'];

function getFeedbackSubject(type = '', email = '') {
  const suffix = email ? ` — ${email}` : '';
  switch (String(type).trim()) {
    case 'Feature Request': return `[fitmacros feedback] Feature Request${suffix}`;
    case 'Bug Report': return `[fitmacros feedback] Bug Report${suffix}`;
    case 'UX Feedback': return `[fitmacros feedback] UX Feedback${suffix}`;
    default: return `[fitmacros feedback] General Suggestion${suffix}`;
  }
}

function validateFeedbackPayload(body = {}) {
  const name = trimText(body.name, 120);
  const email = trimText(body.email, 160);
  const feedbackType = trimText(body.feedbackType, 80);
  const message = trimText(body.message, 3000);
  const route = trimText(body.route, 120);
  const userAgent = trimText(body.userAgent, 500);
  const attachmentResult = normalizeSubmittedAttachments(body.attachments);
  if (!name) return { error: 'Name is required.' };
  if (!requireValidEmail(email)) return { error: 'A valid email is required.' };
  if (!requireAllowedValue(feedbackType, allowedFeedbackTypes)) return { error: 'A valid feedback type is required.' };
  const messageIssue = validatePublicSubmissionMessageQuality(message);
  if (messageIssue) return { error: messageIssue };
  if (attachmentResult.error) return { error: attachmentResult.error };
  return { value: { name, email, feedbackType, message, route, userAgent, attachments: attachmentResult.value } };
}

function buildFeedbackConfirmationText(payload = {}) {
  return [
    'Thanks for your fitmacros feedback',
    '',
    payload.name ? `Hi ${payload.name},` : 'Hi,',
    '',
    'Thanks for sharing feedback with fitmacros. We received your message and will review it as we improve the product.',
    '',
    `Category: ${payload.feedbackType || 'General Suggestion'}`,
    '',
    'Message:',
    payload.message || '',
    '',
    ...buildAttachmentSummaryLines(payload.attachments || []),
    '',
    'For follow-ups, please use Feedback inside fitmacros so your request stays routed properly.',
  ].join('\n');
}

async function sendFeedbackConfirmation(payload, supportEmail = '') {
  const html = buildPublicSubmissionConfirmationHtml({
    type: 'Feedback',
    topicLabel: 'Category',
    topic: payload.feedbackType,
    alias: payload.name,
    message: payload.message,
    attachments: payload.attachments,
  });

  return sendStructuredEmail({
    to: payload.email,
    bcc: supportEmail,
    subject: 'Thanks for your fitmacros feedback',
    text: buildFeedbackConfirmationText(payload),
    html,
    tags: {
      provider: 'fitmacros',
      channel: 'feedback',
      type: 'confirmation',
    },
  });
}

async function deliverFeedbackSubmission(payload, authContext = {}) {
  const subject = getFeedbackSubject(payload.feedbackType, payload.email);
  const submittedAt = new Date();
  const text = [
    `Submission Type: Feedback`,
    `Feedback Type: ${payload.feedbackType}`,
    `Name/Nickname: ${payload.name}`,
    `Email: ${payload.email}`,
    `UID: ${authContext.uid || 'Unknown'}`,
    `Current Route: ${payload.route || '/feedback'}`,
    `Submitted At: ${submittedAt.toISOString()}`,
    `Browser/User Agent: ${payload.userAgent || 'Not captured'}`,
    ...buildAttachmentSummaryLines(payload.attachments),
    '',
    'Message:',
    payload.message,
  ].join('\n');
  const html = buildPublicSubmissionHtml({
    type: 'Feedback',
    title: 'Feedback submission',
    topicLabel: 'Feedback type',
    topic: payload.feedbackType,
    name: payload.name,
    email: payload.email,
    uid: authContext.uid || 'Unknown',
    signedInEmail: authContext.email || '',
    route: payload.route || '/feedback',
    userAgent: payload.userAgent || 'Not captured',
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
      channel: 'feedback',
      type: 'internal',
    },
  });

  let confirmationEmailResult = null;
  const supportEmail = readResendConfig().toEmail;
  try {
    confirmationEmailResult = await sendFeedbackConfirmation(payload, supportEmail);
  } catch (error) {
    logger.warn('feedback_confirmation_email_failed', {
      email: payload.email,
      feedbackType: payload.feedbackType,
      message: error?.message || '',
    });
  }

  return { subject, supportEmailId: supportEmailResult?.id || '', confirmationEmailId: confirmationEmailResult?.id || '' };
}

module.exports = {
  allowedFeedbackTypes,
  buildFeedbackConfirmationText,
  getFeedbackSubject,
  validateFeedbackPayload,
  deliverFeedbackSubmission,
  sendFeedbackConfirmation,
};
