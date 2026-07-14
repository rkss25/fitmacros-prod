import { validateContactSubmission, validateFeedbackSubmission } from './publicSubmissionValidation';
import { PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR } from './publicSubmissionMessageQuality';

describe('publicSubmissionValidation', () => {
  it('rejects obvious junk contact messages', () => {
    const errors = validateContactSubmission({
      name: 'Alias',
      email: 'user@example.com',
      topic: 'General Inquiry',
      message: 'shahahhsbdbdbbdbddbbdbddbdbbd',
    });

    expect(errors.message).toBe(PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR);
  });

  it('accepts clear contact messages', () => {
    const errors = validateContactSubmission({
      name: 'Alias',
      email: 'user@example.com',
      topic: 'Billing / Account',
      message: 'I need help checking my billing account status.',
    });

    expect(errors.message).toBeUndefined();
  });

  it('rejects obvious junk feedback messages', () => {
    const errors = validateFeedbackSubmission({
      name: 'Alias',
      email: 'user@example.com',
      feedbackType: 'UX Feedback',
      message: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    });

    expect(errors.message).toBe(PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR);
  });
});
