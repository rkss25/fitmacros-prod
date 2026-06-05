const { sendStructuredEmail } = require('./resendHelpers');
const { requireAllowedValue, requireValidEmail, trimText } = require('./submissionSecurityHelpers');
const { normalizeSubmittedAttachments, buildAttachmentSummaryLines } = require('./submissionAttachmentHelpers');

const allowedFeedbackTypes = ['Feature Request', 'Bug Report', 'UX Feedback', 'General Suggestion'];

function getFeedbackSubject(type = '') {
  switch (String(type).trim()) {
    case 'Feature Request': return 'Feedback - Feature Request';
    case 'Bug Report': return 'Feedback - Bug Report';
    case 'UX Feedback': return 'Feedback - UX Feedback';
    default: return 'Feedback - General Suggestion';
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
  if (message.length < 10) return { error: 'Message is too short.' };
  if (attachmentResult.error) return { error: attachmentResult.error };
  return { value: { name, email, feedbackType, message, route, userAgent, attachments: attachmentResult.value } };
}

async function deliverFeedbackSubmission(payload, authContext = {}) {
  const subject = getFeedbackSubject(payload.feedbackType);
  const text = [
    `Submission Type: Feedback`,
    `Feedback Type: ${payload.feedbackType}`,
    `Name/Nickname: ${payload.name}`,
    `Email: ${payload.email}`,
    `UID: ${authContext.uid || 'Unknown'}`,
    `Current Route: ${payload.route || '/feedback'}`,
    `Submitted At: ${new Date().toISOString()}`,
    `Browser/User Agent: ${payload.userAgent || 'Not captured'}`,
    ...buildAttachmentSummaryLines(payload.attachments),
    '',
    'Message:',
    payload.message,
  ].join('\n');
  await sendStructuredEmail({ subject, replyTo: payload.email, text, attachments: payload.attachments });
  return subject;
}

module.exports = { allowedFeedbackTypes, getFeedbackSubject, validateFeedbackPayload, deliverFeedbackSubmission };
