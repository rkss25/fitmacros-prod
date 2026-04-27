const { sendStructuredEmail } = require('./resendHelpers');
const { requireAllowedValue, requireValidEmail, trimText } = require('./submissionSecurityHelpers');
const { normalizeSubmittedAttachments, buildAttachmentSummaryLines } = require('./submissionAttachmentHelpers');

const allowedTopics = ['Billing / Account', 'Business Inquiry', 'Partnership', 'Press / Media', 'General Inquiry'];

function getContactSubject(topic = '') {
  switch (String(topic).trim()) {
    case 'Billing / Account': return 'Contact - Billing';
    case 'Business Inquiry': return 'Contact - Business Inquiry';
    case 'Partnership': return 'Contact - Partnership';
    case 'Press / Media': return 'Contact - Press';
    default: return 'Contact - General Inquiry';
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
  if (message.length < 10) return { error: 'Message is too short.' };
  if (attachmentResult.error) return { error: attachmentResult.error };
  return { value: { name, email, topic, message, accountContext, attachments: attachmentResult.value } };
}

async function deliverContactSubmission(payload, extra = {}) {
  const subject = getContactSubject(payload.topic);
  const text = [
    `Submission Type: Contact`,
    `Topic: ${payload.topic}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Existing User Context: ${payload.accountContext || 'Not provided'}`,
    `Submitted At: ${new Date().toISOString()}`,
    `Route: ${extra.route || '/contact'}`,
    `Browser/User Agent: ${extra.userAgent || 'Not captured'}`,
    ...buildAttachmentSummaryLines(payload.attachments),
    '',
    'Message:',
    payload.message,
  ].join('\n');
  await sendStructuredEmail({ subject, replyTo: payload.email, text, attachments: payload.attachments });
  return subject;
}

module.exports = { allowedTopics, getContactSubject, validateContactPayload, deliverContactSubmission };
