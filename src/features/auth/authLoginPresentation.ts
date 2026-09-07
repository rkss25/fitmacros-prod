export const EMAIL_LINK_RESEND_COOLDOWN_SECONDS = 120;

export function formatCooldownSeconds(totalSeconds: number): string {
  const seconds = Math.max(0, Number(totalSeconds) || 0);
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = String(seconds % 60).padStart(2, '0');

  return `${minutesPart}:${secondsPart}`;
}

export function getEmailButtonLabel(
  status: string,
  cooldownSeconds = 0,
  retryAfterSeconds = 0,
): string {
  if (status === 'sending') return 'Sending…';
  if (status === 'completing') return 'Signing in…';
  if (status === 'failed' && retryAfterSeconds > 0) {
    return `Try again in ${formatCooldownSeconds(retryAfterSeconds)}`;
  }
  if (status === 'sent' && cooldownSeconds > 0) {
    return `Resend email in ${formatCooldownSeconds(cooldownSeconds)}`;
  }
  if (status === 'sent') return 'Resend email';
  if (status === 'needs_email') return 'Finish sign-in';
  return 'Continue with email';
}

export function getEmailStatusMessage(
  status: string,
  email: string,
  cooldownSeconds = 0,
  retryAfterSeconds = 0,
): string {
  if (status === 'sent') {
    const baseMessage = email
      ? `Check ${email} for the sign-in link.`
      : 'Check your email for the sign-in link.';

    if (cooldownSeconds > 0) {
      return `${baseMessage} It may take up to 2 minutes to arrive.`;
    }

    return baseMessage;
  }

  if (status === 'failed' && retryAfterSeconds > 0) {
    const targetCopy = email ? ` for ${email}` : '';
    return `Please wait ${formatCooldownSeconds(retryAfterSeconds)} before requesting another sign-in link${targetCopy}.`;
  }

  if (status === 'needs_email') {
    return 'Enter the same email address to finish sign-in.';
  }

  return '';
}
