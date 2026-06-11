const { sendStructuredEmail } = require('./resendHelpers');
const { requireAllowedValue, requireValidEmail, trimText } = require('./submissionSecurityHelpers');
const { normalizeSubmittedAttachments, buildAttachmentSummaryLines } = require('./submissionAttachmentHelpers');
const { buildPublicSubmissionHtml } = require('./emailTemplateHelpers');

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
  if (message.length < 10) return { error: 'Message is too short.' };
  if (attachmentResult.error) return { error: attachmentResult.error };
  return { value: { name, email, topic, message, accountContext, attachments: attachmentResult.value } };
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
  await sendStructuredEmail({ subject, replyTo: payload.email, text, html, attachments: payload.attachments });
  return subject;
}

module.exports = { allowedTopics, getContactSubject, validateContactPayload, deliverContactSubmission };
