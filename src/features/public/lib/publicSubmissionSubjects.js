export const contactTopicOptions = [
  'Billing / Account',
  'Business Inquiry',
  'Partnership',
  'Press / Media',
  'General Inquiry',
];

export const feedbackTypeOptions = [
  'Feature Request',
  'Bug Report',
  'UX Feedback',
  'General Suggestion',
];

export function getContactSubject(topic = '') {
  switch (String(topic).trim()) {
    case 'Billing / Account':
      return 'Contact - Billing';
    case 'Business Inquiry':
      return 'Contact - Business Inquiry';
    case 'Partnership':
      return 'Contact - Partnership';
    case 'Press / Media':
      return 'Contact - Press';
    default:
      return 'Contact - General Inquiry';
  }
}

export function getFeedbackSubject(type = '') {
  switch (String(type).trim()) {
    case 'Feature Request':
      return 'Feedback - Feature Request';
    case 'Bug Report':
      return 'Feedback - Bug Report';
    case 'UX Feedback':
      return 'Feedback - UX Feedback';
    default:
      return 'Feedback - General Suggestion';
  }
}
