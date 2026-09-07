import { describe, expect, it } from 'vitest';

import {
  EMAIL_LINK_RESEND_COOLDOWN_SECONDS,
  formatCooldownSeconds,
  getEmailButtonLabel,
  getEmailStatusMessage,
} from './authLoginPresentation';

describe('authLoginPresentation', () => {
  it('preserves the current email-link cooldown and provider copy', () => {
    expect(EMAIL_LINK_RESEND_COOLDOWN_SECONDS).toBe(120);
    expect(formatCooldownSeconds(120)).toBe('2:00');
    expect(getEmailButtonLabel('idle')).toBe('Continue with email');
    expect(getEmailButtonLabel('sending')).toBe('Sending…');
    expect(getEmailButtonLabel('completing')).toBe('Signing in…');
    expect(getEmailButtonLabel('sent', 120)).toBe('Resend email in 2:00');
    expect(getEmailButtonLabel('sent', 0)).toBe('Resend email');
    expect(getEmailButtonLabel('needs_email')).toBe('Finish sign-in');
    expect(getEmailButtonLabel('failed', 0, 45)).toBe('Try again in 0:45');
  });

  it('preserves the current email-link status messages', () => {
    expect(getEmailStatusMessage('sent', 'user@example.com', 120))
      .toBe('Check user@example.com for the sign-in link. It may take up to 2 minutes to arrive.');
    expect(getEmailStatusMessage('sent', '', 0))
      .toBe('Check your email for the sign-in link.');
    expect(getEmailStatusMessage('failed', 'user@example.com', 0, 45))
      .toBe('Please wait 0:45 before requesting another sign-in link for user@example.com.');
    expect(getEmailStatusMessage('needs_email', '', 0))
      .toBe('Enter the same email address to finish sign-in.');
  });
});
