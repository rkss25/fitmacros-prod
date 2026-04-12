import { contactTopicOptions, feedbackTypeOptions } from './publicSubmissionSubjects';

export function validateContactSubmission(values) {
  const errors = {};
  if (!String(values.name || '').trim()) errors.name = 'Please add your name.';
  if (!/^.+@.+\..+$/.test(String(values.email || '').trim())) errors.email = 'Please enter a valid email.';
  if (!contactTopicOptions.includes(values.topic)) errors.topic = 'Please choose a topic.';
  const message = String(values.message || '').trim();
  if (message.length < 10) errors.message = 'Please add a little more detail.';
  if (message.length > 3000) errors.message = 'Please keep the message under 3000 characters.';
  return errors;
}

export function validateFeedbackSubmission(values) {
  const errors = {};
  if (!String(values.name || '').trim()) errors.name = 'Please add your name or nickname.';
  if (!/^.+@.+\..+$/.test(String(values.email || '').trim())) errors.email = 'Please enter a valid email.';
  if (!feedbackTypeOptions.includes(values.feedbackType)) errors.feedbackType = 'Please choose a feedback type.';
  const message = String(values.message || '').trim();
  if (message.length < 10) errors.message = 'Please add a little more detail.';
  if (message.length > 3000) errors.message = 'Please keep the message under 3000 characters.';
  return errors;
}
