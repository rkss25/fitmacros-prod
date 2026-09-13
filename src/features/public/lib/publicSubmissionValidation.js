import { contactTopicOptions, feedbackTypeOptions } from './publicSubmissionSubjects';
import { validatePublicSubmissionMessageQuality } from './publicSubmissionMessageQuality';

export function validateContactSubmission(values) {
  const errors = {};
  if (!String(values.name || '').trim()) errors.name = 'Please add your name.';
  if (!/^.+@.+\..+$/.test(String(values.email || '').trim())) errors.email = 'Please enter a valid email.';
  if (!contactTopicOptions.includes(values.topic)) errors.topic = 'Please choose a topic.';
  const message = String(values.message || '').trim();
  const messageIssue = validatePublicSubmissionMessageQuality(message);
  if (messageIssue) errors.message = messageIssue;
  return errors;
}

/**
 * @param {Record<string, unknown>} values
 * @returns {Record<string, string>}
 */
export function validateFeedbackSubmission(values) {
  const errors = {};
  if (!String(values.name || '').trim()) errors.name = 'Please add your name or nickname.';
  if (!/^.+@.+\..+$/.test(String(values.email || '').trim())) errors.email = 'Please enter a valid email.';
  if (!feedbackTypeOptions.includes(values.feedbackType)) errors.feedbackType = 'Please choose a feedback type.';
  const message = String(values.message || '').trim();
  const messageIssue = validatePublicSubmissionMessageQuality(message);
  if (messageIssue) errors.message = messageIssue;
  return errors;
}
